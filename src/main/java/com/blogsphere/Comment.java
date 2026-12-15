package com.blogsphere;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class Comment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(nullable = false, length = 1000) String text;
    @ManyToOne(optional = false) Article article;
    @ManyToOne(optional = false) User author;
    Instant createdAt = Instant.now();
}
