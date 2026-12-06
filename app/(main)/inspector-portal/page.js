'use client';
import { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Camera, 
  Clock, 
  ChevronRight, 
  FileText, 
  Check, 
  X, 
  Star, 
  Layers, 
  User, 
  Calendar, 
  DollarSign, 
  ArrowRight, 
  ExternalLink, 
  Upload,
  RefreshCw,
  Search
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from './InspectorPortal.module.css';
import { api, IMAGE_BASE_URL } from '@/lib/api';

export default function InspectorPortalPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('handover'); // 'handover', 'return', 'archive'
  const [activeModalRental, setActiveModalRental] = useState(null);
  const [modalStage, setModalStage] = useState('Handover'); // 'Handover' or 'Return'
  const [submitting, setSubmitting] = useState(false);
  const [baselineData, setBaselineData] = useState(null);
  const [loadingBaseline, setLoadingBaseline] = useState(false);

  // Inspector Account (Defaulting to Inspector Tariq #1019)
  const [inspector, setInspector] = useState({
    userId: 1019,
    username: 'Inspector Tariq',
    role: 'Certified Quality Verifier & Arbiter'
  });

  // Modal Form State
  const [checklist, setChecklist] = useState({
    screenWorking: true,
    bodyDamageFree: true,
    keyboardFunctional: true,
    portsWorking: true,
    accessoriesComplete: true,
    powerBatteryOk: true
  });
  const [overallCondition, setOverallCondition] = useState(5);
  const [isDamaged, setIsDamaged] = useState(false);
  const [damageType, setDamageType] = useState('Cracked Screen');
  const [damageFee, setDamageFee] = useState(50);
  const [checklistNotes, setChecklistNotes] = useState('');
  const [inspectorVerdict, setInspectorVerdict] = useState('');
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    // Check if logged in user is an inspector or set to 1019
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        const u = JSON.parse(stored);
        if (u.role === 'Inspector') {
          setInspector({
            userId: u.id || u.userId,
            username: u.name || u.username,
            role: 'Certified Quality Verifier'
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      // Fetch tasks for inspector Tariq (or pool)
      const data = await api.get(`/Inspection/assigned/1019`);
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch inspection tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const getProductImage = (item) => {
    if (item?.product?.images && item.product.images.length > 0) {
      const img = item.product.images[0];
      if (img.startsWith('http')) return img;
      return `${IMAGE_BASE_URL}${img.startsWith('/') ? '' : '/'}${img}`;
    }
    return 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&q=80';
  };

  // Filter tasks into queues
  const handoverQueue = tasks.filter(t => 
    t.status === 'PendingHandover' || 
    t.status === 'Approved' || 
    (t.status === 'Pending' && !t.hasHandoverInspection)
  );

  const returnQueue = tasks.filter(t => 
    t.status === 'ReturnRequested' || 
    t.status === 'PendingReturnInspection' || 
    (t.status === 'Active' && !t.hasReturnInspection)
  );

  const archiveQueue = tasks.filter(t => 
    t.status === 'Completed' || 
    t.status === 'Disputed' || 
    t.status === 'RejectedDueToDamage' ||
    t.hasReturnInspection
  );

  const openAuditModal = async (rental, stage) => {
    setActiveModalRental(rental);
    setModalStage(stage);
    setIsDamaged(false);
    setDamageType('Cracked Screen');
    setDamageFee(50);
    setOverallCondition(5);
    setChecklist({
      screenWorking: true,
      bodyDamageFree: true,
      keyboardFunctional: true,
      portsWorking: true,
      accessoriesComplete: true,
      powerBatteryOk: true
    });
    setChecklistNotes('');
    setInspectorVerdict(stage === 'Handover' 
      ? 'All hardware functions certified. Product matches listed condition. Handover approved.' 
      : 'Product thoroughly inspected upon return. Tested screen, keys, and casing.');

    // Pre-populate realistic high-resolution audit photos for standard verification
    if (stage === 'Handover') {
      setPhotos([
        { imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&q=80', photoLabel: 'Front / Screen On' },
        { imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&q=80', photoLabel: 'Keyboard & Trackpad' },
        { imageUrl: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?w=600&q=80', photoLabel: 'Chassis & Ports' }
      ]);
    } else {
      // If Return, fetch Handover baseline first to allow side-by-side comparison!
      setLoadingBaseline(true);
      try {
        const fullDetails = await api.get(`/Inspection/rental/${rental.rentalId}`);
        setBaselineData(fullDetails.handover);
      } catch (err) {
        console.error('Could not fetch baseline:', err);
        setBaselineData(null);
      } finally {
        setLoadingBaseline(false);
      }

      setPhotos([
        { imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&q=80', photoLabel: 'Return Screen Check' },
        { imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&q=80', photoLabel: 'Return Keyboard Check' }
      ]);
    }
  };

  const addPresetDamagePhoto = () => {
    setIsDamaged(true);
    setOverallCondition(2);
    setChecklist(prev => ({ ...prev, screenWorking: false, bodyDamageFree: false }));
    setPhotos(prev => [
      ...prev,
      { imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80', photoLabel: 'Evidence: Cracked Screen Damage' }
    ]);
    setInspectorVerdict('Severe display fracture observed that was absent in baseline photos. Renter liable.');
  };

  const handleToggleChecklist = (key) => {
    setChecklist(prev => {
      const next = { ...prev, [key]: !prev[key] };
      const failedCount = Object.values(next).filter(v => !v).length;
      if (failedCount > 0) {
        setIsDamaged(true);
        setOverallCondition(Math.max(1, 5 - failedCount));
      } else {
        setIsDamaged(false);
        setOverallCondition(5);
      }
      return next;
    });
  };

  const handleSubmitAudit = async () => {
    if (!activeModalRental) return;
    setSubmitting(true);
    try {
      const payload = {
        rentalId: activeModalRental.rentalId,
        inspectorId: inspector.userId,
        stage: modalStage,
        overallCondition: Number(overallCondition),
        screenWorking: checklist.screenWorking,
        bodyDamageFree: checklist.bodyDamageFree,
        keyboardFunctional: checklist.keyboardFunctional,
        portsWorking: checklist.portsWorking,
        accessoriesComplete: checklist.accessoriesComplete,
        powerBatteryOk: checklist.powerBatteryOk,
        isDamaged: isDamaged,
        damageType: isDamaged ? damageType : 'None',
        damageFee: isDamaged ? Number(damageFee) : 0,
        checklistNotes: checklistNotes || `${modalStage} inspection verified with photo baseline`,
        inspectorVerdict: inspectorVerdict || (isDamaged ? 'Damage detected and certified by independent inspector' : 'Clean condition certified by independent inspector'),
        photos: photos.map(p => ({ imageUrl: p.imageUrl, photoLabel: p.photoLabel }))
      };

      await api.post('/Inspection/submit', payload);

      alert(`✅ ${modalStage} Audit Successfully Submitted!\n${isDamaged ? '⚠️ Damage verdict recorded and liability assigned.' : '✨ Clean inspection certified.'}`);
      setActiveModalRental(null);
      fetchTasks();
    } catch (err) {
      alert(err.message || 'Failed to submit inspection');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Verifier Hero Banner */}
      <div className={styles.verifierBanner}>
        <div className={styles.bannerLeft}>
          <div className={styles.shieldIconWrapper}>
            <ShieldCheck size={36} color="#ffffff" />
          </div>
          <div>
            <h1 className={styles.bannerTitle}>EasyRent Quality & Dispute Center</h1>
            <p className={styles.bannerSubtitle}>
              Independent 3rd-Party Physical Verification, Baseline Certification & Dispute Audit
            </p>
            <div className={styles.badgeVerified}>
              <CheckCircle2 size={14} /> Official Platform Verifier & Neutral Arbiter
            </div>
          </div>
        </div>

        <div className={styles.bannerRight}>
          <div className={styles.inspectorAvatar}>
            {inspector.username?.[0] || 'I'}
          </div>
          <div className={styles.inspectorInfo}>
            <span className={styles.inspectorName}>{inspector.username}</span>
            <span className={styles.inspectorRole}>ID: #{inspector.userId} • Verifier Portal</span>
          </div>
          <button 
            onClick={fetchTasks} 
            title="Refresh Data"
            style={{ color: '#ffffff', opacity: 0.8, marginLeft: '8px', cursor: 'pointer' }}
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ background: '#e0e7ff', color: '#4338ca' }}>
            <Layers size={24} />
          </div>
          <div>
            <div className={styles.statValue}>{tasks.length}</div>
            <div className={styles.statLabel}>Total Assigned Rentals</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ background: '#ede9fe', color: '#7e22ce' }}>
            <Camera size={24} />
          </div>
          <div>
            <div className={styles.statValue}>{handoverQueue.length}</div>
            <div className={styles.statLabel}>Pending Pre-Rental Handovers</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ background: '#fef3c7', color: '#b45309' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className={styles.statValue}>{returnQueue.length}</div>
            <div className={styles.statLabel}>Pending Return Audits</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ background: '#dcfce7', color: '#15803d' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div className={styles.statValue}>{archiveQueue.length}</div>
            <div className={styles.statLabel}>Resolved / Certified Audits</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabsContainer}>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'handover' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('handover')}
        >
          <Camera size={18} />
          <span>1. Pre-Rental Handover Queue (Baseline)</span>
          <span className={styles.tabCounter}>{handoverQueue.length}</span>
        </button>

        <button 
          className={`${styles.tabBtn} ${activeTab === 'return' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('return')}
        >
          <Clock size={18} />
          <span>2. Post-Rental Return Queue (Audit)</span>
          <span className={styles.tabCounter}>{returnQueue.length}</span>
        </button>

        <button 
          className={`${styles.tabBtn} ${activeTab === 'archive' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('archive')}
        >
          <FileText size={18} />
          <span>3. Audit Archive & Dispute Proofs</span>
          <span className={styles.tabCounter}>{archiveQueue.length}</span>
        </button>
      </div>

      {/* Tasks Queue Display */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
          <RefreshCw size={32} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
          <p style={{ marginTop: '12px', fontWeight: 600 }}>Loading Assigned Inspections...</p>
        </div>
      ) : (
        <div>
          {/* TAB 1: PRE-RENTAL HANDOVERS */}
          {activeTab === 'handover' && (
            handoverQueue.length === 0 ? (
              <div className={styles.emptyState}>
                <CheckCircle2 size={48} className={styles.emptyIcon} style={{ color: '#22c55e' }} />
                <h3 className={styles.emptyTitle}>No Pending Pre-Rental Inspections</h3>
                <p className={styles.emptyText}>All approved bookings have been verified and handed over.</p>
              </div>
            ) : (
              <div className={styles.cardsGrid}>
                {handoverQueue.map((item) => (
                  <div key={item.rentalId} className={styles.taskCard}>
                    <div className={styles.taskCardHeader}>
                      <span className={styles.rentalIdTag}>Rental #{item.rentalId}</span>
                      <span className={`${styles.stageBadge} ${styles.stageHandover}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className={styles.taskCardBody}>
                      <div className={styles.productRow}>
                        <img 
                          src={getProductImage(item)} 
                          alt={item.product?.title} 
                          className={styles.productThumbnail} 
                        />
                        <div className={styles.productMeta}>
                          <span className={styles.productTitle}>{item.product?.title}</span>
                          <span className={styles.productRate}>Rs. {item.product?.pricePerDay} / day</span>
                        </div>
                      </div>

                      <div className={styles.partiesBox}>
                        <div className={styles.partyItem}>
                          <span className={styles.partyLabel}>Person B (Owner):</span>
                          <span className={styles.partyName}>{item.owner?.username} ({item.owner?.city})</span>
                        </div>
                        <div className={styles.partyItem}>
                          <span className={styles.partyLabel}>Person A (Renter):</span>
                          <span className={styles.partyName}>{item.renter?.username} ({item.renter?.city})</span>
                        </div>
                        <div className={styles.partyItem}>
                          <span className={styles.partyLabel}>Rental Period:</span>
                          <span className={styles.partyName}>
                            {new Date(item.startDate).toLocaleDateString()} - {new Date(item.endDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={styles.taskFooter}>
                      <button 
                        className={styles.auditActionBtn}
                        onClick={() => openAuditModal(item, 'Handover')}
                      >
                        <ShieldCheck size={18} />
                        Perform Handover Audit (Create Baseline)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {/* TAB 2: POST-RENTAL RETURNS */}
          {activeTab === 'return' && (
            returnQueue.length === 0 ? (
              <div className={styles.emptyState}>
                <Clock size={48} className={styles.emptyIcon} />
                <h3 className={styles.emptyTitle}>No Items Awaiting Return Inspection</h3>
                <p className={styles.emptyText}>When renters request returns, items will appear here for baseline comparison.</p>
              </div>
            ) : (
              <div className={styles.cardsGrid}>
                {returnQueue.map((item) => (
                  <div key={item.rentalId} className={styles.taskCard}>
                    <div className={styles.taskCardHeader}>
                      <span className={styles.rentalIdTag}>Rental #{item.rentalId}</span>
                      <span className={`${styles.stageBadge} ${styles.stageReturn}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className={styles.taskCardBody}>
                      <div className={styles.productRow}>
                        <img 
                          src={getProductImage(item)} 
                          alt={item.product?.title} 
                          className={styles.productThumbnail} 
                        />
                        <div className={styles.productMeta}>
                          <span className={styles.productTitle}>{item.product?.title}</span>
                          <span className={styles.productRate}>Total: Rs. {item.totalAmount}</span>
                        </div>
                      </div>

                      <div className={styles.partiesBox}>
                        <div className={styles.partyItem}>
                          <span className={styles.partyLabel}>Returning Customer:</span>
                          <span className={styles.partyName}>{item.renter?.username}</span>
                        </div>
                        <div className={styles.partyItem}>
                          <span className={styles.partyLabel}>Product Owner:</span>
                          <span className={styles.partyName}>{item.owner?.username}</span>
                        </div>
                        <div className={styles.partyItem}>
                          <span className={styles.partyLabel}>Baseline Certified:</span>
                          <span className={styles.partyName} style={{ color: '#16a34a' }}>
                            {item.hasHandoverInspection ? '✓ Photos Logged' : 'Pending Baseline'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={styles.taskFooter}>
                      <button 
                        className={styles.auditActionBtn}
                        style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
                        onClick={() => openAuditModal(item, 'Return')}
                      >
                        <ShieldCheck size={18} />
                        Perform Return Audit & Check Baseline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {/* TAB 3: ARCHIVE & RESOLVED DISPUTES */}
          {activeTab === 'archive' && (
            archiveQueue.length === 0 ? (
              <div className={styles.emptyState}>
                <FileText size={48} className={styles.emptyIcon} />
                <h3 className={styles.emptyTitle}>No Completed Audits Yet</h3>
                <p className={styles.emptyText}>Completed inspections and resolved disputes will be cataloged here.</p>
              </div>
            ) : (
              <div className={styles.cardsGrid}>
                {archiveQueue.map((item) => (
                  <div key={item.rentalId} className={styles.taskCard}>
                    <div className={styles.taskCardHeader}>
                      <span className={styles.rentalIdTag}>Rental #{item.rentalId}</span>
                      <span className={`${styles.stageBadge} ${item.status === 'Disputed' ? styles.stageDisputed : styles.stageCompleted}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className={styles.taskCardBody}>
                      <div className={styles.productRow}>
                        <img 
                          src={getProductImage(item)} 
                          alt={item.product?.title} 
                          className={styles.productThumbnail} 
                        />
                        <div className={styles.productMeta}>
                          <span className={styles.productTitle}>{item.product?.title}</span>
                          <span className={styles.productRate}>
                            {item.status === 'Disputed' ? `Liability Fee: Rs. ${item.damageFee}` : 'Clean Return Verified'}
                          </span>
                        </div>
                      </div>

                      <div className={styles.partiesBox}>
                        <div className={styles.partyItem}>
                          <span className={styles.partyLabel}>Owner:</span>
                          <span className={styles.partyName}>{item.owner?.username}</span>
                        </div>
                        <div className={styles.partyItem}>
                          <span className={styles.partyLabel}>Renter:</span>
                          <span className={styles.partyName}>{item.renter?.username}</span>
                        </div>
                        {item.damageNotes && (
                          <div style={{ marginTop: '4px', color: '#b91c1c', fontSize: '0.8rem', fontWeight: 600 }}>
                            ⚠️ {item.damageNotes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={styles.taskFooter}>
                      <button 
                        className={styles.detailsBtn}
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={() => router.push(`/rental-details/${item.rentalId}`)}
                      >
                        <ExternalLink size={16} /> View Inspection Certificate & Evidence
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {/* INSPECTION MODAL */}
      {activeModalRental && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitle}>
                <ShieldCheck size={26} color="#7e22ce" />
                <span>
                  {modalStage === 'Handover' 
                    ? 'Pre-Rental Handover Audit (Create Baseline)' 
                    : 'Post-Rental Return Audit (Compare Against Baseline)'}
                </span>
              </div>
              <button className={styles.closeBtn} onClick={() => setActiveModalRental(null)}>
                <X size={24} />
              </button>
            </div>

            <div className={styles.modalBody}>
              {/* Product & Parties Context Banner */}
              <div style={{ background: '#f8fafc', padding: '14px 18px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{activeModalRental.product?.title}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    Owner: <strong>{activeModalRental.owner?.username}</strong> → Renter: <strong>{activeModalRental.renter?.username}</strong>
                  </div>
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, background: '#ede9fe', color: '#7e22ce', padding: '6px 12px', borderRadius: '8px' }}>
                  Rental ID #{activeModalRental.rentalId}
                </div>
              </div>

              {/* SIDE-BY-SIDE BASELINE DISPLAY (Only when doing Return Audit!) */}
              {modalStage === 'Return' && (
                <div className={styles.baselineComparisonBox}>
                  <div className={styles.baselineHeader}>
                    <ShieldCheck size={18} />
                    <span>Handover Baseline Reference (Condition Recorded at Start)</span>
                  </div>
                  <div className={styles.baselineText}>
                    {baselineData ? (
                      <div>
                        <div><strong>Handover Condition Score:</strong> {baselineData.overallCondition} / 5.0 ⭐</div>
                        <div><strong>Inspector Notes at Handover:</strong> {baselineData.inspectorVerdict || 'Certified functional at initial handover.'}</div>
                        {baselineData.photos && baselineData.photos.length > 0 && (
                          <div>
                            <div style={{ marginTop: '8px', fontWeight: 600, fontSize: '0.8rem', color: '#1e40af' }}>
                              Baseline Photos Captured at Handover:
                            </div>
                            <div className={styles.baselinePhotosRow}>
                              {baselineData.photos.map((p, idx) => (
                                <img key={idx} src={p.imageUrl} alt={p.photoLabel} className={styles.baselinePhotoThumb} title={p.photoLabel} />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>Loading baseline inspection photos for side-by-side comparison...</div>
                    )}
                  </div>
                </div>
              )}

              {/* Standardized Hardware Checklist */}
              <div>
                <div className={styles.sectionTitle}>
                  <Layers size={18} />
                  <span>Standard Hardware & Condition Checklist</span>
                </div>
                <div className={styles.checklistGrid}>
                  <div 
                    className={`${styles.checklistItem} ${checklist.screenWorking ? styles.checked : styles.failed}`}
                    onClick={() => handleToggleChecklist('screenWorking')}
                  >
                    <span className={styles.checklistLabel}>Screen & Display Functional</span>
                    <div className={`${styles.toggleSwitch} ${checklist.screenWorking ? styles.on : ''}`}>
                      <div className={styles.toggleDot} />
                    </div>
                  </div>

                  <div 
                    className={`${styles.checklistItem} ${checklist.bodyDamageFree ? styles.checked : styles.failed}`}
                    onClick={() => handleToggleChecklist('bodyDamageFree')}
                  >
                    <span className={styles.checklistLabel}>Body, Casing & Hinges Intact</span>
                    <div className={`${styles.toggleSwitch} ${checklist.bodyDamageFree ? styles.on : ''}`}>
                      <div className={styles.toggleDot} />
                    </div>
                  </div>

                  <div 
                    className={`${styles.checklistItem} ${checklist.keyboardFunctional ? styles.checked : styles.failed}`}
                    onClick={() => handleToggleChecklist('keyboardFunctional')}
                  >
                    <span className={styles.checklistLabel}>Keyboard & Touchpad Working</span>
                    <div className={`${styles.toggleSwitch} ${checklist.keyboardFunctional ? styles.on : ''}`}>
                      <div className={styles.toggleDot} />
                    </div>
                  </div>

                  <div 
                    className={`${styles.checklistItem} ${checklist.portsWorking ? styles.checked : styles.failed}`}
                    onClick={() => handleToggleChecklist('portsWorking')}
                  >
                    <span className={styles.checklistLabel}>Ports, Power & Battery Healthy</span>
                    <div className={`${styles.toggleSwitch} ${checklist.portsWorking ? styles.on : ''}`}>
                      <div className={styles.toggleDot} />
                    </div>
                  </div>

                  <div 
                    className={`${styles.checklistItem} ${checklist.accessoriesComplete ? styles.checked : styles.failed}`}
                    onClick={() => handleToggleChecklist('accessoriesComplete')}
                  >
                    <span className={styles.checklistLabel}>Original Charger & Cable Included</span>
                    <div className={`${styles.toggleSwitch} ${checklist.accessoriesComplete ? styles.on : ''}`}>
                      <div className={styles.toggleDot} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Condition Rating */}
              <div className={styles.ratingBox}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Condition Rating Score</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Rate the overall functional & aesthetic score</div>
                </div>
                <div className={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={28}
                      className={styles.starBtn}
                      fill={star <= overallCondition ? '#f59e0b' : 'none'}
                      color={star <= overallCondition ? '#f59e0b' : '#cbd5e1'}
                      onClick={() => setOverallCondition(star)}
                    />
                  ))}
                  <span style={{ fontWeight: 700, fontSize: '1.1rem', marginLeft: '6px' }}>{overallCondition}.0</span>
                </div>
              </div>

              {/* Photo Evidence Capture */}
              <div>
                <div className={styles.sectionTitle}>
                  <Camera size={18} />
                  <span>Mandatory Photographic Evidence</span>
                </div>

                <div className={styles.photoPresetsRow}>
                  <button 
                    type="button" 
                    className={styles.presetChip}
                    onClick={() => {
                      setPhotos([
                        { imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&q=80', photoLabel: 'Front / Screen On' },
                        { imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&q=80', photoLabel: 'Keyboard & Trackpad' },
                        { imageUrl: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?w=600&q=80', photoLabel: 'Chassis & Ports' }
                      ]);
                      setIsDamaged(false);
                      setOverallCondition(5);
                    }}
                  >
                    📸 Apply Clean Pristine Photos
                  </button>

                  <button 
                    type="button" 
                    className={`${styles.presetChip} ${isDamaged ? styles.activePreset : ''}`}
                    onClick={addPresetDamagePhoto}
                    style={{ borderColor: '#ef4444', color: '#dc2626' }}
                  >
                    ⚠️ Attach Broken / Damaged Screen Evidence
                  </button>
                </div>

                <div className={styles.photosGalleryGrid}>
                  {photos.map((p, idx) => (
                    <div key={idx} className={styles.photoCard}>
                      <img src={p.imageUrl} alt={p.photoLabel} />
                      <div className={styles.photoTag}>{p.photoLabel}</div>
                      <button 
                        type="button" 
                        className={styles.removePhotoBtn}
                        onClick={() => setPhotos(photos.filter((_, i) => i !== idx))}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verdict & Binding Decision */}
              <div className={styles.verdictSection}>
                <div className={styles.sectionTitle}>
                  <ShieldCheck size={18} />
                  <span>Inspector Official Verdict</span>
                </div>

                <div className={styles.decisionBtnsRow}>
                  <button
                    type="button"
                    className={`${styles.decisionChoiceBtn} ${styles.passDecision} ${!isDamaged ? styles.chosen : ''}`}
                    onClick={() => {
                      setIsDamaged(false);
                      setOverallCondition(5);
                      setInspectorVerdict(modalStage === 'Handover'
                        ? 'Handover certified. Item is in verified good working condition.'
                        : 'Clean return certified. Matches handover baseline with zero new damage.');
                    }}
                  >
                    <CheckCircle2 size={28} />
                    <span>
                      {modalStage === 'Handover' 
                        ? '✓ Pass Handover & Certify Baseline' 
                        : '✓ Certify Clean Return (Matches Baseline)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`${styles.decisionChoiceBtn} ${styles.failDecision} ${isDamaged ? styles.chosen : ''}`}
                    onClick={() => {
                      setIsDamaged(true);
                      setOverallCondition(2);
                      setInspectorVerdict(modalStage === 'Handover'
                        ? 'Defective on Handover! Item is already broken before renter takes custody. Rental aborted.'
                        : 'DAMAGE DETECTED: Item returned damaged. Baseline photos prove damage was caused during rental.');
                    }}
                  >
                    <AlertTriangle size={28} />
                    <span>
                      {modalStage === 'Handover' 
                        ? '⚠️ Defective from Owner (Abort & Protect Renter)' 
                        : '⚠️ New Damage Detected (Hold Renter Liable)'}
                    </span>
                  </button>
                </div>

                {isDamaged && (
                  <div className={styles.damageInputsBox}>
                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Damage Classification:</label>
                      <select 
                        className={styles.selectInput}
                        value={damageType}
                        onChange={(e) => setDamageType(e.target.value)}
                      >
                        <option value="Cracked Screen / Display Fracture">Cracked Screen / Display Fracture</option>
                        <option value="Liquid Spill / Water Damage">Liquid Spill / Water Damage</option>
                        <option value="Broken Hinges / Casing Dent">Broken Hinges / Casing Dent</option>
                        <option value="Keypad Malfunction / Missing Keys">Keypad Malfunction / Missing Keys</option>
                        <option value="Burnt Ports / Power Failure">Burnt Ports / Power Failure</option>
                      </select>
                    </div>

                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Estimated Repair / Liability Fee (Rs.):</label>
                      <input 
                        type="number" 
                        className={styles.textInput}
                        value={damageFee}
                        onChange={(e) => setDamageFee(e.target.value)}
                        placeholder="Enter repair amount"
                      />
                    </div>
                  </div>
                )}

                <div className={styles.inputGroup} style={{ marginTop: '14px' }}>
                  <label className={styles.inputLabel}>Inspector Detailed Audit Statement:</label>
                  <textarea 
                    rows={3} 
                    className={styles.textareaInput}
                    value={inspectorVerdict}
                    onChange={(e) => setInspectorVerdict(e.target.value)}
                    placeholder="Enter binding inspector report notes..."
                  />
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button 
                type="button" 
                className={styles.cancelModalBtn}
                onClick={() => setActiveModalRental(null)}
              >
                Cancel
              </button>

              <button 
                type="button" 
                className={styles.submitAuditBtn}
                disabled={submitting}
                onClick={handleSubmitAudit}
              >
                <ShieldCheck size={18} />
                {submitting ? 'Submitting Binding Audit...' : `Submit Official ${modalStage} Audit`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
