package com.blogsphere;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(nullable = false) String name;
    @Column(nullable = false, unique = true) String username;
    @Column(nullable = false, unique = true) String email;
    @Column(nullable = false) String passwordHash;
    @Column(length = 500) String bio;
    @Column(columnDefinition = "LONGTEXT") String avatar;
    Instant joined = Instant.now();
}
