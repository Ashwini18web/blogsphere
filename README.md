# BlogSphere

A full-stack blogging platform built with Java Spring Boot and MySQL.

## Features
- Register and login with BCrypt-hashed passwords and session security
- Write and publish articles with a rich text editor
- Article HTML is cleaned on the server (jsoup) to block XSS
- Comments from logged-in users
- Search, categories and a responsive design

## Tech stack
Java 21, Spring Boot 3, Spring Security, Spring Data JPA, MySQL, HTML, CSS, JavaScript, Bootstrap

## How to run
1. Install JDK 21 and MySQL, and start MySQL.
2. Set the environment variable `DB_PASSWORD` to your MySQL password.
3. Run `BlogSphereApplication`.
4. Open http://localhost:8080