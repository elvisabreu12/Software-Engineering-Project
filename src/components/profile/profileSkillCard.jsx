import React, { useState, useEffect } from 'react';

const LEVELS = ['Beginner', 'Intermediate', 'Expert'];
const LEVEL_WIDTH = { Beginner: 33, Intermediate: 66, Expert: 100 };

export default function profileSkillCard({
  profile,
  categories,
  canEdit,
  api,
  onSkillsUpdated,
}) {
  const [draftSkills, setDraftSkills] = useState([]);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  
  useEffect(() => {
    setDraftSkills(
      (profile.skills || []).map((s, idx) => ({
        _key: `${s.skill}-${idx}-${Date.now()}`,
        skill: s.skill || '',
        level: s.level || 'Intermediate',
      }))
    );
  }, [profile]);

  const handleAddRow = () => {
    setDraftSkills((prev) => [
      ...prev,
      { _key: `new-${Date.now()}-${Math.random()}`, skill: '', level: 'Intermediate' },
    ]);
  };

  const handleRemoveRow = (key) => {
    setDraftSkills((prev) => prev.filter((item) => item._key !== key));
  };

  const handleChangeRow = (key, field, value) => {
    setDraftSkills((prev) =>
      prev.map((item) => (item._key === key ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async () => {
    setMessage(null);
    setSaving(true);

    const payloadSkills = draftSkills
      .map(({ skill, level }) => ({ skill: skill.trim(), level }))
      .filter((s) => s.skill);

    try {
      const updatedProfile = await api(`/users/${profile.user_id}/skills`, {
        method: 'PUT',
        body: JSON.stringify({ skills: payloadSkills }),
      });
      setMessage({ text: 'Skills saved.', kind: 'ok' });
      if (onSkillsUpdated) {
        onSkillsUpdated(updatedProfile);
      }
    } catch (err) {
      setMessage({ text: err.message || 'Failed to save skills.', kind: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ticket-section">
      <h3>Skills</h3>
      <div className="section-sub">
        Pick the kinds of issues this person can handle. Used to match new tickets to the right
        technician.
      </div>

      {canEdit ? (
        <>
          <div id="skills">
            {draftSkills.map((row) => {
              
              const optionNames = [...categories];
              if (
                row.skill &&
                !optionNames.some((n) => n.toLowerCase() === row.skill.toLowerCase())
              ) {
                optionNames.push(row.skill);
              }

              return (
                <div className="field skill-row" key={row._key}>
                  <select
                    className="sk-name"
                    aria-label="Skill"
                    style={{ flex: '1 1 200px', minWidth: '160px' }}
                    value={row.skill}
                    onChange={(e) => handleChangeRow(row._key, 'skill', e.target.value)}
                  >
                    <option value="">Select a category</option>
                    {optionNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>

                  <select
                    className="sk-level"
                    aria-label="Level"
                    style={{ flex: '0 0 150px' }}
                    value={row.level}
                    onChange={(e) => handleChangeRow(row._key, 'level', e.target.value)}
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="btn-light sk-remove"
                    aria-label="Remove skill"
                    onClick={() => handleRemoveRow(row._key)}
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>

          {message && (
            <div id="skills-msg" className={`msg ${message.kind}`}>
              {message.text}
            </div>
          )}

          <div className="actions">
            <button
              type="button"
              id="add-skill"
              className="btn-light"
              onClick={handleAddRow}
            >
              + Add skill
            </button>
            <button
              type="button"
              id="save-skills"
              className="btn-msg"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save skills'}
            </button>
          </div>
        </>
      ) : !profile.skills || profile.skills.length === 0 ? (
        <div className="empty">No skills listed.</div>
      ) : (
        profile.skills.map((s, idx) => (
          <div className="skill-bar" key={`${s.skill}-${idx}`}>
            <div className="row">
              <span>{s.skill}</span>
              <span>{s.level}</span>
            </div>
            <div className="track">
              <div
                className="fill"
                style={{ width: `${LEVEL_WIDTH[s.level] || 33}%` }}
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
}