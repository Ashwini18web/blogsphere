package com.blogsphere;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class Article {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(nullable = false) String title;
    @Column(length = 500) String description;
    String category;
    String tags;
    int readTime = 1;
    @Column(columnDefinition = "LONGTEXT") String cover;
    @Column(columnDefinition = "LONGTEXT") String html;
    @ManyToOne(optional = false) User author;
    Instant createdAt = Instant.now();
}
