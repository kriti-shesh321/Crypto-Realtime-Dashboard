import bcrypt from "bcryptjs";
import { pool } from "../config/db";
import dotenv from "dotenv";

dotenv.config();

async function seedUsers() {
    const users = [
        { username: "Kei Izumi", password: "123456789" },
        { username: "Rei Sora", password: "qwertyuiop" },
    ];

    for (const user of users) {
        const hashed = await bcrypt.hash(user.password, 10);

        await pool.query(
            `INSERT INTO users (username, password_hash)
            VALUES ($1, $2)
            ON CONFLICT (username) DO NOTHING;`,
            [user.username, hashed]
        );

        console.log(`Seeded user: ${user.username}`);
    }

    await pool.end();
}

seedUsers()
    .then(() => {
        console.log("Seeding complete.");
        process.exit(0);
    })
    .catch((err) => {
        console.error("Error seeding users:", err);
        process.exit(1);
    });
