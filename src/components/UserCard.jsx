import React from 'react';
import { Star, Award, BookOpen, MapPin } from 'lucide-react';

export default function UserCard({ user }) {
  const { name, email, title, avatar, bio, location, hoursTaught, hoursLearned, rating } = user;

  return (
    <div className="user-card">
      <img 
        src={avatar} 
        alt={name} 
        className="user-card-avatar"
      />

      <div className="user-card-body">
        <h2 className="user-card-name">{name}</h2>
        <p className="user-card-title">{title}</p>

        {email && (
          <p className="user-card-email">
            Account email: {email}
          </p>
        )}
        
        <p className="user-card-bio">{bio}</p>

        <div className="user-stats-bar">
          <span className="user-stat-item">
            <MapPin size={14} color="var(--text-muted)" /> {location}
          </span>
          <span className="user-stat-item">
            <Star size={14} fill="#d97706" color="#d97706" /> {rating} Rating
          </span>
          <span className="user-stat-item">
            <Award size={14} color="var(--success)" /> {hoursTaught} hrs Taught
          </span>
          <span className="user-stat-item">
            <BookOpen size={14} color="var(--primary)" /> {hoursLearned} hrs Learned
          </span>
        </div>
      </div>
    </div>
  );
}
