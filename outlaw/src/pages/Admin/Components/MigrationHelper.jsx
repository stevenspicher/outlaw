import React, { useState } from 'react';
import { Button, Alert, Card, Spinner } from 'react-bootstrap';
import { migrateActors } from '../../../utils/migrateActors';

const MigrationHelper = () => {
    const [migrating, setMigrating] = useState(false);
    const [result, setResult] = useState(null);

    const handleMigrate = async () => {
        if (!window.confirm('This will add all hardcoded actors to the active show. Continue?')) {
            return;
        }

        setMigrating(true);
        setResult(null);

        try {
            const migrationResult = await migrateActors();
            setResult(migrationResult);
        } catch (error) {
            setResult({
                success: false,
                message: error.message
            });
        } finally {
            setMigrating(false);
        }
    };

    return (
        <Card className="mb-3">
            <Card.Body>
                <Card.Title>Migration Helper</Card.Title>
                <Card.Text>
                    Click the button below to automatically add all actors from the hardcoded data to your active show.
                    After migration, you'll need to upload actor photos manually through the Actors tab.
                </Card.Text>

                <Button
                    variant="primary"
                    onClick={handleMigrate}
                    disabled={migrating}
                >
                    {migrating ? (
                        <>
                            <Spinner
                                as="span"
                                animation="border"
                                size="sm"
                                role="status"
                                aria-hidden="true"
                                className="me-2"
                            />
                            Migrating Actors...
                        </>
                    ) : (
                        'Migrate Actors to Firebase'
                    )}
                </Button>

                {result && (
                    <Alert variant={result.success ? 'success' : 'danger'} className="mt-3">
                        {result.success ? (
                            <>
                                <Alert.Heading>Migration Successful!</Alert.Heading>
                                <p>Added actors to show: <strong>{result.showUsed}</strong></p>
                                <hr />
                                <div className="mb-0">
                                    <p className="mb-2">Results:</p>
                                    <ul>
                                        {result.results.map((r, i) => (
                                            <li key={i} className={r.success ? 'text-success' : 'text-danger'}>
                                                {r.success ? '✓' : '✗'} {r.name}
                                                {r.imageNote && <small className="text-muted"> - {r.imageNote}</small>}
                                            </li>
                                        ))}
                                    </ul>
                                    <p className="mt-3 mb-0">
                                        <strong>Next step:</strong> Go to the Actors tab and upload photos for each actor.
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                <Alert.Heading>Migration Failed</Alert.Heading>
                                <p>{result.message}</p>
                            </>
                        )}
                    </Alert>
                )}
            </Card.Body>
        </Card>
    );
};

export default MigrationHelper;
