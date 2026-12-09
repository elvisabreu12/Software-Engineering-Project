import React, { useState, useEffect } from 'react';
import Sidebar from '../components/sidebar';
import ProfileDetailsCard from '../components/profile/profileDetailCard';
import ProfileSkillsCard from '../components/profile/profileSkillCard';
import '../styles/theme.css';
import '../styles/dash.css';
import '../styles/dark.css';

export default function profile({ currentUser, setCurrentUser, api, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProfileData() {
      if (!currentUser) return;

      const params = new URLSearchParams(window.location.search);
      const idParam = params.get('id');

      try {
        setLoading(true);

        // Fetch category names for the skill dropdown
        let fetchedCategories = [];
        try {
          const cats = await api('/categories');
          fetchedCategories = cats.map((c) => c.category_name);
        } catch {
          // Ignore if categories fail to load
        }

        const targetProfile =
          idParam && Number(idParam) !== currentUser.user_id
            ? await api(`/users/${encodeURIComponent(idParam)}/profile`)
            : await api('/profile');

        if (isMounted) {
          setCategories(fetchedCategories);
          setProfile(targetProfile);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load profile.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProfileData();
    return () => {
      isMounted = false;
    };
  }, [currentUser, api]);

  const isOwn = Boolean(profile && currentUser && profile.user_id === currentUser.user_id);
  const isStaff = (profile?.access_level ?? 1) >= 2;
  const canEditSkills = isOwn || (currentUser?.access_level ?? currentUser?.role_id ?? 1) >= 3;

  const handleProfileUpdated = (updatedProfile) => {
    setProfile(updatedProfile);
    if (isOwn && setCurrentUser) {
      setCurrentUser((prev) => ({
        ...prev,
        user_name: updatedProfile.user_name,
        user_email: updatedProfile.user_email,
      }));
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        currentUser={isOwn && profile ? profile : currentUser}
        activePage="profile"
        onLogout={onLogout}
      />

      <div className="main-container">
        <header>
          <div className="header-title" id="page-title">
            {profile ? (isOwn ? 'My Profile' : profile.user_name) : 'Profile'}
          </div>
        </header>

        <div className="content" id="content">
          {loading ? (
            <div className="empty">Loading...</div>
          ) : error ? (
            <div className="msg error">{error}</div>
          ) : profile ? (
            <>
              <ProfileDetailsCard
                profile={profile}
                isOwn={isOwn}
                api={api}
                onProfileUpdated={handleProfileUpdated}
              />

              {isStaff && (
                <ProfileSkillsCard
                  profile={profile}
                  categories={categories}
                  canEdit={canEditSkills}
                  api={api}
                  onSkillsUpdated={(updated) => setProfile(updated)}
                />
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}