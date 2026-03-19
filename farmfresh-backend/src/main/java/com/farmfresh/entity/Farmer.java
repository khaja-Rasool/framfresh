package com.farmfresh.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "farmers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Farmer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "farmer_id")
    private Long id;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "user_id", referencedColumnName = "user_id")
    private User user;

    @Column(name = "farm_name")
    private String farmName;

    private String location;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(name = "bank_details")
    private String bankDetails;

    @Column(name = "verification_status")
    private String verificationStatus;
}
