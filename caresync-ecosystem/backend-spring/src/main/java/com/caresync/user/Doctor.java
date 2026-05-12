package com.caresync.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Entity
@Table(name = "doctors")
@PrimaryKeyJoinColumn(name = "id")
@SQLDelete(sql = "UPDATE doctors SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("deleted_at IS NULL")
public class Doctor extends User {

    @Column(name = "license_id", unique = true, nullable = false, length = 50)
    private String licenseId;

    @Column(length = 100)
    private String specialization;

    @Column(length = 100)
    private String department;

    @Column(name = "years_exp")
    private Integer yearsExp;

    @Column(name = "opening_time", length = 10)
    private String openingTime = "09:00 AM";

    @Column(name = "closing_time", length = 10)
    private String closingTime = "05:00 PM";
}
