const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// DIP: підключення до PostgreSQL

class Database {
    constructor() {
        this.pool = new Pool({
            user: "postgres",
            host: "localhost",
            database: "solid_users_db",
            password: "postgres",
            port: 5432,
        });
    }

    async query(sql, params = []) {
        const result = await this.pool.query(sql, params);
        return result.rows;
    }
}

// SRP: модель

class User {
    constructor(name, email, role) {
        this.name = name;
        this.email = email;
        this.role = role;
    }
}

// SRP: валідація

class UserValidator {
    static validate(user) {
        if (!user.name || !user.email || !user.role) {
            throw new Error("Усі поля обов'язкові");
        }

        if (!user.email.includes("@")) {
            throw new Error("Некоректний email");
        }

        const roles = ["USER", "ADMIN", "SUPER_ADMIN"];
        if (!roles.includes(user.role)) {
            throw new Error("Некоректна роль");
        }
    }
}

// Repository

class UserRepository {
    constructor(db) {
        this.db = db;
    }

    async getAll() {
        return this.db.query("SELECT * FROM users ORDER BY id DESC");
    }

    async add(user) {
        return this.db.query(
            "INSERT INTO users(name,email,role) VALUES($1,$2,$3)",
            [user.name, user.email, user.role]
        );
    }

    async search(text) {
        return this.db.query(
            `SELECT * FROM users 
       WHERE name ILIKE $1 OR email ILIKE $1 OR role ILIKE $1`,
            [`%${text}%`]
        );
    }

    async delete(id) {
        return this.db.query("DELETE FROM users WHERE id=$1", [id]);
    }
}

// Service

class UserService {
    constructor(repo) {
        this.repo = repo;
    }

    getUsers() {
        return this.repo.getAll();
    }

    createUser(data) {
        const user = new User(data.name, data.email, data.role);
        UserValidator.validate(user);
        return this.repo.add(user);
    }

    searchUsers(text) {
        return this.repo.search(text);
    }

    deleteUser(id) {
        return this.repo.delete(id);
    }
}

const db = new Database();
const repo = new UserRepository(db);
const service = new UserService(repo);

// API

app.get("/api/users", async (req, res) => {
    const users = await service.getUsers();
    res.json(users);
});

app.post("/api/users", async (req, res) => {
    try {
        await service.createUser(req.body);
        res.json({ message: "Користувач доданий" });
    } catch (e) {
        res.status(400).json({ message: e.message });
    }
});

app.get("/api/users/search", async (req, res) => {
    const users = await service.searchUsers(req.query.q || "");
    res.json(users);
});

app.delete("/api/users/:id", async (req, res) => {
    await service.deleteUser(req.params.id);
    res.json({ message: "Видалено" });
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});