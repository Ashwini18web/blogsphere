package com.blogsphere;
import jakarta.persistence.*;

@Entity @Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(nullable = false) String name;
    @Column(nullable = false, unique = true) String username;
    @Column(nullable = false, unique = true) String email;
    @Column(nullable = false) String passwordHash;
}
