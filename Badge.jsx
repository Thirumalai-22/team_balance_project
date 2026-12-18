import React from "react";

/*
    Badge — colored status/category pill
    Props: text, type (see CSS classes)
    
    Automatic mapping for common values
*/

const BADGE_MAP = {
    /* Status */
    ACTIVE: "green",
    INACTIVE: "gray",
    AVAILABLE: "green",
    PARTIALLY_AVAILABLE: "amber",
    UNAVAILABLE: "red",
    OPEN: "blue",
    DRAFT: "gray",
    TEAM_FORMATION: "violet",
    IN_PROGRESS: "teal",
    COMPLETED: "green",
    CANCELLED: "red",
    GENERATED: "indigo",
    CONFIRMED: "green",
    MANUAL: "amber",
    AUTOMATIC: "teal",
    /* Proficiency / Experience */
    BEGINNER: "gray",
    INTERMEDIATE: "blue",
    ADVANCED: "green",
    /* Score Classification */
    Excellent: "green",
    Good: "blue",
    Average: "amber",
    "Needs Improvement": "red",
    /* Project type */
    ACADEMIC: "indigo",
    HACKATHON: "orange",
    COMPETITION: "violet",
    EVENT: "teal",
    OTHER: "gray",
    /* Skill categories */
    PROGRAMMING: "blue",
    DATABASE: "teal",
    WEB: "indigo",
    DESIGN: "violet",
    TESTING: "amber",
    COMMUNICATION: "green",
};

const Badge = ({ text, type }) => {
    const badgeType = type || BADGE_MAP[text] || "gray";
    return (
        <span className={`badge badge-${badgeType}`}>
            {text}
        </span>
    );
};

export default Badge;
