'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { urlAvatar } from '@/lib/avatar';

const LABELS_CATEGORIE = {
  un_doux: 'Un Doux',
  un_chaud: 'Un Chaud',
  piment: 'Piment',
  piquant: 'Piquant',
  poemes: 'Poèmes et Lettres',
  chat_fiction: 'Chat Fiction',
};
const COULEURS_CATEGORIE = {
  un_doux: '#E85D8A',
  un_chaud: '#3F8F5C',
  piment: '#E08A1D',
  piquant: '#D4321F',
  poemes: '#9B5FC0',
  chat_fiction: '#C9A227',
};

function urgence(dateSoumission) {
  const jours = (Date.now() - new Date(dateSoumission).getTime()) / (1000 * 60 * 60 * 24);
  if (jours >= 6) return { label: `⏱️ ${Math.floor(jours)} j — urgent`, bg: '#FBE7E4', color: '#B23A2E' };
  if (jours >= 3) return { label: `⏱️ ${Math.floor(jours)} j`, bg: '#FBF1DF', color: '#8A6412' };
  return { label: jours < 1 ? "⏱️ Aujourd'hui" : `⏱️ ${Math.floor(jours)} j`, bg: '#E3F1EF', color: '#0A5F63' };
}

export default function AdminQueue({ textes }) {
  const router = useRouter();
  const [refuseOpenId, setRefuseOpenId] = useState(null);
  const [raison, setRaison] = useState('');
  const [chargement, setChargement] = useState(null);
  const [texteOuvertId, setTexteOuvertId] = useState(null);

  // Correction du texte par l'admin (titre + contenu).
  const [correctionId, setCorrectionId] = useState(null);
  const [titreEdit, setTitreEdit] = useState('');
  const [contenuEdit, setContenuEdit] = useState('');
  const [enregistrementId, setEnregistrementId] = useState(null);
  const [erreurCorrection, setErreurCorrection] = useState('');
  const [modifs, setModifs] = useState({});
  const liste = textes.map((t) => (modifs[t.id] ? { ...t, ...modifs[t.id] } : t));

  function ouvrirCorrection(t) {
    setErreurCorrection('');
    setRefuseOpenId(null);
    setTexteOuvertId(null);
    setTitreEdit(t.titre);
    setContenuEdit(t.contenu);
    setCorrectionId(t.id);
  }

  function annulerCorrection() {
    setCorrectionId(null);
    setErreurCorrection('');
  }

  // Enregistre la correction ; si `puisAccepter`, publie ensuite le texte corrigé.
  async function enregistrerCorrection(id, puisAccepter) {
    setErreurCorrection('');
    setEnregistrementId(id);
    try {
      const res = await fetch(`/api/admin/textes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titre: titreEdit, contenu: contenuEdit }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur lors de la correction.');
      setModifs((prev) => ({ ...prev, [id]: { titre: data.titre, contenu: data.contenu } }));
      setCorrectionId(null);
      if (puisAccepter) {
        await accepter(id);
      } else {
        router.refresh();
      }
    } catch (err) {
      setErreurCorrection(err.message);
    } finally {
      setEnregistrementId(null);
    }
  }

  async function accepter(id) {
    setChargement(id);
    await fetch('/api/admin/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texte_id: id }),
    });
    setChargement(null);
    router.refresh();
  }

  async function refuser(id) {
    if (!raison.trim()) return;
    setChargement(id);
    await fetch('/api/admin/refuse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texte_id: id, raison }),
    });
    setChargement(null);
    setRefuseOpenId(null);
    setRaison('');
    router.refresh();
  }

  if (textes.length === 0) {
    return (
      <div style={{
        marginTop: 24, textAlign: 'center', padding: '48px 24px', background: '#F8F3E8',
        border: '1px dashed #DDD2BC', borderRadius: 16, color: '#6B6255',
      }}>
        <div style={{ fontSize: '2rem' }}>✨</div>
        <p style={{ marginTop: 8 }}>File d'attente vide, tout est à jour.</p>
      </div>
    );
  }

  return (
    <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {liste.map((t) => {
        const couleur = COULEURS_CATEGORIE[t.categorie] || '#DDD2BC';
        const u = urgence(t.date_soumission);
        const avatar = urlAvatar(t.udc_users?.avatar_path);
        return (
          <div key={t.id} style={{
            background: '#fff', border: '1px solid #DDD2BC', borderLeft: `4px solid ${couleur}`,
            borderRadius: 16, padding: 22, boxShadow: '0 2px 10px rgba(43,38,32,0.04)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              {t.image_signed_url && (
                <img src={t.image_signed_url} alt="" style={{
                  width: 88, height: 88, objectFit: 'cover', borderRadius: 12, flexShrink: 0,
                  boxShadow: '0 2px 8px rgba(43,38,32,0.12)',
                }} />
              )}
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{
                    background: couleur, color: '#fff', fontSize: '0.72rem', fontWeight: 700,
                    padding: '4px 12px', borderRadius: 100, textTransform: 'uppercase', letterSpacing: '0.03em',
                  }}>
                    {LABELS_CATEGORIE[t.categorie]}
                  </span>
                  <span style={{ background: u.bg, color: u.color, fontSize: '0.72rem', fontWeight: 700, padding: '4px 12px', borderRadius: 100 }}>
                    {u.label}
                  </span>
                  {t.langue === 'ht' && (
                    <span style={{ border: '1px solid #DDD2BC', color: '#6B6255', fontSize: '0.7rem', fontWeight: 700, padding: '3px 10px', borderRadius: 100 }}>
                      HT
                    </span>
                  )}
                </div>
                <h3 style={{ fontFamily: 'Fraunces, serif', marginTop: 10, fontSize: '1.1rem' }}>{t.titre}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', color: '#6B6255', marginTop: 6 }}>
                  {avatar ? (
                    <img src={avatar} alt="" style={{ width: 18, height: 18, borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{
                      width: 18, height: 18, borderRadius: '50%', background: '#F8F3E8', color: '#0A5F63',
                      fontSize: '0.65rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {t.udc_users?.pseudo?.[0]?.toUpperCase() || '?'}
                    </span>
                  )}
                  @{t.udc_users?.pseudo} · {new Date(t.date_soumission).toLocaleDateString('fr-FR')}
                </div>
                {(t.tags?.length > 0 || t.orientation_hh || t.orientation_ff) && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                    {t.orientation_hh && <span style={chipStyle}>HH</span>}
                    {t.orientation_ff && <span style={chipStyle}>FF</span>}
                    {t.tags?.map((tag) => <span key={tag} style={chipStyle}>{tag}</span>)}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  onClick={() => accepter(t.id)}
                  disabled={chargement === t.id}
                  style={{
                    background: '#0E7C81', color: '#fff', border: 'none', borderRadius: 100, padding: '9px 20px',
                    fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem', boxShadow: '0 2px 8px rgba(14,124,129,0.25)',
                  }}
                >
                  ✓ Accepter
                </button>
                <button
                  onClick={() => (correctionId === t.id ? annulerCorrection() : ouvrirCorrection(t))}
                  style={{ background: 'none', border: '1px solid #0E7C81', color: '#0A5F63', borderRadius: 100, padding: '9px 20px', fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem' }}
                >
                  ✏️ Corriger
                </button>
                <button
                  onClick={() => {
                    const nouveau = refuseOpenId === t.id ? null : t.id;
                    setRefuseOpenId(nouveau);
                    setRaison('');
                  }}
                  style={{ background: 'none', border: '1px solid #B23A2E', color: '#B23A2E', borderRadius: 100, padding: '9px 20px', fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem' }}
                >
                  ✕ Refuser
                </button>
              </div>
            </div>

            {correctionId === t.id ? (
              <div style={{ marginTop: 16, background: '#F8F3E8', border: '1px solid #DDD2BC', borderRadius: 12, padding: '16px 18px' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6B6255' }}>Titre</label>
                <input
                  value={titreEdit}
                  onChange={(e) => setTitreEdit(e.target.value)}
                  maxLength={150}
                  style={{ width: '100%', boxSizing: 'border-box', padding: 10, border: '1px solid #DDD2BC', borderRadius: 10, marginTop: 4, marginBottom: 12, fontSize: '1rem' }}
                />
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6B6255' }}>Texte</label>
                <textarea
                  value={contenuEdit}
                  onChange={(e) => setContenuEdit(e.target.value)}
                  style={{
                    width: '100%', boxSizing: 'border-box', minHeight: 320, padding: 12, border: '1px solid #DDD2BC',
                    borderRadius: 10, marginTop: 4, fontFamily: 'Fraunces, serif', fontSize: '0.95rem', lineHeight: 1.7,
                  }}
                />
                <p style={{ fontSize: '0.75rem', color: '#6B6255', marginTop: 6 }}>
                  {contenuEdit.trim() ? contenuEdit.trim().split(/\s+/).length : 0} mots
                </p>
                {erreurCorrection && (
                  <p style={{ background: '#FBE7E4', color: '#B23A2E', padding: '8px 12px', borderRadius: 10, fontSize: '0.85rem', marginTop: 8 }}>
                    {erreurCorrection}
                  </p>
                )}
                <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
                  <button
                    onClick={() => enregistrerCorrection(t.id, false)}
                    disabled={enregistrementId === t.id}
                    style={{ background: '#2B2620', color: '#EFE7D8', border: 'none', borderRadius: 100, padding: '9px 18px', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}
                  >
                    {enregistrementId === t.id ? 'Enregistrement...' : '💾 Enregistrer la correction'}
                  </button>
                  <button
                    onClick={() => enregistrerCorrection(t.id, true)}
                    disabled={enregistrementId === t.id}
                    style={{ background: '#0E7C81', color: '#fff', border: 'none', borderRadius: 100, padding: '9px 18px', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}
                  >
                    ✓ Enregistrer et accepter
                  </button>
                  <button
                    onClick={annulerCorrection}
                    style={{ background: 'none', border: '1px solid #DDD2BC', borderRadius: 100, padding: '9px 18px', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem' }}
                  >
                    Annuler
                  </button>
                </div>
              </div>
            ) : texteOuvertId === t.id ? (
              <div style={{
                marginTop: 16, background: '#F8F3E8', border: '1px solid #DDD2BC', borderRadius: 12,
                padding: '16px 18px',
              }}>
                <p style={{
                  fontSize: '0.92rem', color: '#2B2620', lineHeight: 1.8, fontFamily: 'Fraunces, serif',
                  whiteSpace: 'pre-wrap', margin: 0,
                }}>
                  {t.contenu}
                </p>
                <button
                  onClick={() => setTexteOuvertId(null)}
                  style={{
                    marginTop: 14, background: 'none', border: '1px solid #DDD2BC', borderRadius: 100,
                    padding: '7px 16px', fontWeight: 600, cursor: 'pointer', fontSize: '0.82rem', color: '#2B2620',
                  }}
                >
                  Réduire
                </button>
              </div>
            ) : (
              <>
                <p style={{ fontSize: '0.88rem', color: '#6B6255', marginTop: 16, lineHeight: 1.6, fontFamily: 'Fraunces, serif' }}>
                  {t.contenu.slice(0, 220)}...
                </p>
                <button
                  onClick={() => setTexteOuvertId(t.id)}
                  style={{
                    background: 'none', border: 'none', color: '#0A5F63', fontWeight: 700,
                    cursor: 'pointer', fontSize: '0.85rem', padding: 0,
                  }}
                >
                  📖 Lire le texte complet
                </button>
              </>
            )}

            {refuseOpenId === t.id && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #DDD2BC' }}>
                <textarea
                  value={raison}
                  onChange={(e) => setRaison(e.target.value)}
                  placeholder="Raison du refus..."
                  style={{ width: '100%', minHeight: 70, padding: 10, border: '1px solid #DDD2BC', borderRadius: 10 }}
                />
                <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                  <button
                    onClick={() => refuser(t.id)}
                    disabled={chargement === t.id}
                    style={{ background: '#B23A2E', color: '#fff', border: 'none', borderRadius: 100, padding: '8px 16px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Confirmer le refus
                  </button>
                  <button
                    onClick={() => { setRefuseOpenId(null); setRaison(''); }}
                    style={{ background: 'none', border: '1px solid #DDD2BC', borderRadius: 100, padding: '8px 16px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const chipStyle = {
  background: '#F8F3E8', border: '1px solid #DDD2BC', borderRadius: 100,
  padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, color: '#6B6255',
};
