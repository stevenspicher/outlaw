import React, { useState } from 'react';
import { Container, Tab, Tabs, Button, ButtonGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import ShowManager from './Components/ShowManager';
import VenueManager from './Components/VenueManager';
import ActorManager from './Components/ActorManager';
import PerformanceManager from './Components/PerformanceManager';
import './Admin.css';

const Admin = () => {
    const [activeTab, setActiveTab] = useState('shows');
    const navigate = useNavigate();

    return (
        <Container fluid className="admin-page">
            <div className="admin-header text-center py-4">
                <div className="d-flex justify-content-between align-items-center mb-3 px-3">
                    <h1>Admin Dashboard</h1>
                    <ButtonGroup>
                        <Button variant="outline-primary" onClick={() => navigate('/')}>
                            Main Page
                        </Button>
                        <Button variant="outline-secondary" onClick={() => navigate('/backstage')}>
                            Backstage
                        </Button>
                    </ButtonGroup>
                </div>
                <p className="text-muted">Manage your shows, venues, actors, and performances</p>
            </div>

            <Tabs
                id="admin-tabs"
                activeKey={activeTab}
                onSelect={(k) => setActiveTab(k)}
                className="mb-3"
                justify
            >
                <Tab eventKey="shows" title="Shows">
                    <ShowManager />
                </Tab>
                <Tab eventKey="venues" title="Venues">
                    <VenueManager />
                </Tab>
                <Tab eventKey="actors" title="Actors">
                    <ActorManager />
                </Tab>
                <Tab eventKey="performances" title="Performances">
                    <PerformanceManager />
                </Tab>
            </Tabs>
        </Container>
    );
};

export default Admin;
