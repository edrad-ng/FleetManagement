// import React from 'react';

// type TruckCardProps = {
//   id: string;
//   type: string;
//   driver: string;
//   route: string;
//   fuelLevel: number; // en pourcentage
//   lastMaintenance: string; // format YYYY-MM-DD
//   nextService: string;     // format YYYY-MM-DD
//   status: 'active' | 'inactive';
// };

// const TruckCard: React.FC<TruckCardProps> = ({
//   id,
//   type,
//   driver,
//   route,
//   fuelLevel,
//   lastMaintenance,
//   nextService,
//   status,
// }) => {
//   return (
//     <div style={styles.card}>
//       <div style={styles.header}>
//         <div>
//           <div style={styles.title}>{id}</div>
//           <div style={styles.subtitle}>{type}</div>
//         </div>
//         <div style={status === 'active' ? styles.activeBadge : styles.inactiveBadge}>
//           {status}
//         </div>
//       </div>

//       <div style={styles.section}>
//         <strong>Driver:</strong> <span style={styles.driver}>{driver}</span>
//         <div style={styles.route}>📍 {route}</div>
//       </div>

//       <div style={styles.section}>
//         <div style={styles.label}>⛽ Fuel Level</div>
//         <div style={styles.fuelContainer}>
//           <div style={{ ...styles.fuelBar, width: `${fuelLevel}%` }} />
//         </div>
//         <div style={styles.fuelText}>{fuelLevel}%</div>
//       </div>

//       <div style={styles.section}>
//         <div>🛠️ <strong>Last Maintenance:</strong> {lastMaintenance}</div>
//         <div>⚙️ <strong>Next Service:</strong> {nextService}</div>
//       </div>

//       <div style={styles.buttonGroup}>
//         <button style={styles.button}>Track</button>
//         <button style={styles.button}>Details</button>
//       </div>
//     </div>
//   );
// };

// const styles: { [key: string]: React.CSSProperties } = {
//   card: {
//     width: '300px',
//     border: '1px solid #e0e0e0',
//     borderRadius: '10px',
//     padding: '16px',
//     fontFamily: 'Segoe UI, sans-serif',
//     backgroundColor: '#fff',
//     boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
//   },
//   header: {
//     display: 'flex',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   title: {
//     fontSize: '18px',
//     fontWeight: 600,
//   },
//   subtitle: {
//     fontSize: '14px',
//     color: '#666',
//   },
//   activeBadge: {
//     backgroundColor: '#e6f9ed',
//     color: '#16a34a',
//     fontWeight: 600,
//     fontSize: '12px',
//     borderRadius: '12px',
//     padding: '4px 10px',
//   },
//   inactiveBadge: {
//     backgroundColor: '#fbeaea',
//     color: '#b91c1c',
//     fontWeight: 600,
//     fontSize: '12px',
//     borderRadius: '12px',
//     padding: '4px 10px',
//   },
//   section: {
//     marginBottom: '12px',
//   },
//   driver: {
//     color: '#3b82f6',
//     marginLeft: 4,
//   },
//   route: {
//     fontSize: '14px',
//     color: '#666',
//     marginTop: 2,
//   },
//   label: {
//     marginBottom: '4px',
//     fontWeight: 500,
//   },
//   fuelContainer: {
//     width: '100%',
//     height: '8px',
//     backgroundColor: '#e5e7eb',
//     borderRadius: '4px',
//     overflow: 'hidden',
//   },
//   fuelBar: {
//     height: '8px',
//     backgroundColor: '#22c55e',
//   },
//   fuelText: {
//     fontSize: '12px',
//     marginTop: 4,
//     color: '#16a34a',
//     fontWeight: 600,
//     textAlign: 'right',
//   },
//   buttonGroup: {
//     display: 'flex',
//     justifyContent: 'space-between',
//     gap: '8px',
//   },
//   button: {
//     flex: 1,
//     padding: '8px 0',
//     borderRadius: '6px',
//     border: '1px solid #d1d5db',
//     backgroundColor: '#f9fafb',
//     cursor: 'pointer',
//     fontWeight: 500,
//   },
// };

// export default TruckCard;
