import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // Estados para la navegación y seguridad
  const [view, setView] = useState('catalog'); // 'catalog' o 'admin'
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Estados para los datos
  const [packages, setPackages] = useState([]);
  const [reservations, setReservations] = useState([]);
  
  // Estados para los formularios
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [clientName, setClientName] = useState('');
  const [message, setMessage] = useState('');

  // Cargar datos iniciales
  useEffect(() => {
    fetch('http://localhost:3001/api/packages')
      .then(res => res.json())
      .then(data => setPackages(data));
      
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    const res = await fetch('http://localhost:3001/api/reservations');
    const result = await res.json();
    setReservations(result.data);
  };

  // Función: Cliente envía solicitud de reserva
  const handleRequestReservation = async (e) => {
    e.preventDefault();
    if (!clientName.trim()) {
      setMessage('Por favor, ingresa tu nombre.');
      return;
    }

    await fetch('http://localhost:3001/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_name: clientName, package_name: selectedPackage.title })
    });

    setMessage('¡Solicitud enviada con éxito! Un agente te contactará pronto.');
    setClientName('');
    setTimeout(() => {
      setSelectedPackage(null);
      setMessage('');
    }, 3000);
    
    fetchReservations(); // Actualizamos la lista oculta del admin
  };

  // Función: Empleado confirma la reserva
  const handleConfirmReservation = async (id) => {
    await fetch(`http://localhost:3001/api/reservations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Confirmada' })
    });
    fetchReservations();
  };

  // Función: Login de empleado
  const handleLogin = () => {
    const password = prompt("Ingresa la contraseña de empleado:");
    if (password === 'admin123') {
      setIsAuthenticated(true);
      setView('admin');
    } else {
      alert("Contraseña incorrecta");
    }
  };

  return (
    <div className="App">
      {/* Barra de Navegación */}
      <nav className="navbar">
        <h2>Fun Travel</h2>
        <div>
          <button onClick={() => setView('catalog')} className={view === 'catalog' ? 'active' : ''}>Catálogo</button>
          <button onClick={isAuthenticated ? () => setView('admin') : handleLogin} className={view === 'admin' ? 'active' : ''}>
            Gestor de Reservas
          </button>
        </div>
      </nav>

      {/* VISTA 1: CATÁLOGO PÚBLICO */}
      {view === 'catalog' && (
        <main className="container catalog-view">
          <h2 className="section-title">Nuestros Destinos</h2>
          <div className="project-grid">
            {packages.map(pkg => (
              <div key={pkg.id} className="card">
                <h3>{pkg.title}</h3>
                <p className="price">{pkg.price}</p>
                <button className="primary-btn" onClick={() => setSelectedPackage(pkg)}>Solicitar Reserva</button>
              </div>
            ))}
          </div>

          {/* Modal de Solicitud para el Cliente */}
          {selectedPackage && (
            <div className="modal-overlay" onClick={() => setSelectedPackage(null)}>
              <div className="modal-content" onClick={e => e.stopPropagation()}>
                <h2>Reservar: {selectedPackage.title}</h2>
                <p>{selectedPackage.description}</p>
                <form onSubmit={handleRequestReservation} className="reservation-form">
                  <input 
                    type="text" 
                    placeholder="Tu nombre completo" 
                    value={clientName} 
                    onChange={(e) => setClientName(e.target.value)} 
                  />
                  <button type="submit" className="primary-btn">Enviar Solicitud</button>
                </form>
                {message && <p className="success-msg">{message}</p>}
                <button className="close-btn" onClick={() => setSelectedPackage(null)}>Cerrar</button>
              </div>
            </div>
          )}
        </main>
      )}

      {/* VISTA 2: GESTOR DE EMPLEADOS */}
      {view === 'admin' && isAuthenticated && (
        <main className="container admin-view">
          <h2 className="section-title">Panel de Administración de Reservas</h2>
          <div className="project-grid">
            {reservations.map(res => (
              <div key={res.id} className="card admin-card">
                <h3>{res.client_name}</h3>
                <p><strong>Paquete:</strong> {res.package_name}</p>
                <p><strong>Estado:</strong> <span className={`status ${res.status === 'Pendiente' ? 'pending' : 'confirmed'}`}>{res.status}</span></p>
                
                {res.status === 'Pendiente' && (
                  <button className="confirm-btn" onClick={() => handleConfirmReservation(res.id)}>Confirmar Reserva</button>
                )}
              </div>
            ))}
            {reservations.length === 0 && <p>No hay reservas en el sistema.</p>}
          </div>
        </main>
      )}
    </div>
  );
}

export default App;