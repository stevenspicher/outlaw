import {addDoc, collection, getDocs, query, where, doc, updateDoc, deleteDoc, getDoc, Timestamp} from "firebase/firestore";
import {db, storage} from "./firebase";
import {ref, uploadBytes, getDownloadURL, deleteObject} from "firebase/storage";


export const addTicketGroup = async ( ticketObject: any)  => {
    try {
        const collectionRef = collection(db, "mollyHoward");
        const docRef = await addDoc(collectionRef, ticketObject);
        return docRef.id;
    } catch (error) {
        console.error("Error adding ticket group:", error);
        throw error;
    }
}

// export const postDocumentsToFirebase = async (appState: any, data: any) => {
//     data.data.documents.forEach((document : any) => {
//         //Todo: add duplicate check
//         addDocument(appState, document).then(() => {} )
//
//     })
// }

export const getDocumentsFromFirebase = async () => {
let results : any = [];
       const collectionRef = collection(db, "mollyHoward");
        const documentQuery = query(collectionRef)
        const querySnapshot = await getDocs(documentQuery)
        if (!querySnapshot.empty) {

            querySnapshot.docs.map(doc => {
                    results.push({...doc.data(), id: doc.id})
                return null
            })
        }
        return results
    };

// ==================== VENUE FUNCTIONS ====================

export const addVenue = async (venueData: any) => {
    try {
        const collectionRef = collection(db, "venues");
        const docRef = await addDoc(collectionRef, {
            ...venueData,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding venue:", error);
        throw error;
    }
};

export const updateVenue = async (venueId: string, venueData: any) => {
    try {
        const docRef = doc(db, "venues", venueId);
        // Only update allowed venue fields to prevent data contamination
        const allowedFields: any = {
            updatedAt: Timestamp.now()
        };

        if (venueData.name !== undefined) allowedFields.name = venueData.name;
        if (venueData.address !== undefined) allowedFields.address = venueData.address;
        if (venueData.website !== undefined) allowedFields.website = venueData.website;
        if (venueData.logoUrl !== undefined) allowedFields.logoUrl = venueData.logoUrl;

        await updateDoc(docRef, allowedFields);
    } catch (error) {
        console.error("Error updating venue:", error);
        throw error;
    }
};

export const deleteVenue = async (venueId: string) => {
    try {
        const docRef = doc(db, "venues", venueId);
        await deleteDoc(docRef);
    } catch (error) {
        console.error("Error deleting venue:", error);
        throw error;
    }
};

export const getVenues = async () => {
    try {
        const collectionRef = collection(db, "venues");
        const querySnapshot = await getDocs(collectionRef);
        const venues: any[] = [];
        querySnapshot.forEach((doc) => {
            venues.push({ id: doc.id, ...doc.data() });
        });
        return venues;
    } catch (error) {
        console.error("Error getting venues:", error);
        throw error;
    }
};

export const getVenue = async (venueId: string) => {
    try {
        const docRef = doc(db, "venues", venueId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() };
        } else {
            throw new Error("Venue not found");
        }
    } catch (error) {
        console.error("Error getting venue:", error);
        throw error;
    }
};

// ==================== SHOW FUNCTIONS ====================

export const addShow = async (showData: any) => {
    try {
        const collectionRef = collection(db, "shows");
        const docRef = await addDoc(collectionRef, {
            ...showData,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding show:", error);
        throw error;
    }
};

export const updateShow = async (showId: string, showData: any) => {
    try {
        const docRef = doc(db, "shows", showId);
        await updateDoc(docRef, {
            ...showData,
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error("Error updating show:", error);
        throw error;
    }
};

export const deleteShow = async (showId: string) => {
    try {
        const docRef = doc(db, "shows", showId);
        await deleteDoc(docRef);
    } catch (error) {
        console.error("Error deleting show:", error);
        throw error;
    }
};

export const getShows = async () => {
    try {
        const collectionRef = collection(db, "shows");
        const querySnapshot = await getDocs(collectionRef);
        const shows: any[] = [];
        querySnapshot.forEach((doc) => {
            shows.push({ id: doc.id, ...doc.data() });
        });
        return shows;
    } catch (error) {
        console.error("Error getting shows:", error);
        throw error;
    }
};

export const getActiveShow = async () => {
    try {
        const collectionRef = collection(db, "shows");
        const q = query(collectionRef, where("isActive", "==", true));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const doc = querySnapshot.docs[0];
            return { id: doc.id, ...doc.data() };
        }
        return null;
    } catch (error) {
        console.error("Error getting active show:", error);
        throw error;
    }
};

// ==================== ACTOR FUNCTIONS ====================

export const addActor = async (actorData: any) => {
    try {
        const collectionRef = collection(db, "actors");
        const docRef = await addDoc(collectionRef, {
            ...actorData,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding actor:", error);
        throw error;
    }
};

export const updateActor = async (actorId: string, actorData: any) => {
    try {
        const docRef = doc(db, "actors", actorId);
        await updateDoc(docRef, {
            ...actorData,
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error("Error updating actor:", error);
        throw error;
    }
};

export const deleteActor = async (actorId: string) => {
    try {
        const docRef = doc(db, "actors", actorId);
        await deleteDoc(docRef);
    } catch (error) {
        console.error("Error deleting actor:", error);
        throw error;
    }
};

export const getActorsByShow = async (showId: string) => {
    try {
        const collectionRef = collection(db, "actors");
        const q = query(
            collectionRef,
            where("showId", "==", showId)
        );
        const querySnapshot = await getDocs(q);
        const actors: any[] = [];
        querySnapshot.forEach((doc) => {
            actors.push({ id: doc.id, ...doc.data() });
        });
        // Sort by order in JavaScript to avoid needing composite index
        return actors.sort((a, b) => (a.order || 0) - (b.order || 0));
    } catch (error) {
        console.error("Error getting actors:", error);
        throw error;
    }
};

export const getAllActors = async () => {
    try {
        const collectionRef = collection(db, "actors");
        const querySnapshot = await getDocs(collectionRef);
        const actors: any[] = [];
        querySnapshot.forEach((doc) => {
            actors.push({ id: doc.id, ...doc.data() });
        });
        return actors;
    } catch (error) {
        console.error("Error getting all actors:", error);
        throw error;
    }
};

// ==================== PERFORMANCE FUNCTIONS ====================

export const addPerformance = async (performanceData: any) => {
    try {
        const collectionRef = collection(db, "performances");
        const docRef = await addDoc(collectionRef, {
            ...performanceData,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding performance:", error);
        throw error;
    }
};

export const updatePerformance = async (performanceId: string, performanceData: any) => {
    try {
        const docRef = doc(db, "performances", performanceId);
        await updateDoc(docRef, {
            ...performanceData,
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error("Error updating performance:", error);
        throw error;
    }
};

export const deletePerformance = async (performanceId: string) => {
    try {
        const docRef = doc(db, "performances", performanceId);
        await deleteDoc(docRef);
    } catch (error) {
        console.error("Error deleting performance:", error);
        throw error;
    }
};

export const getPerformancesByShow = async (showId: string) => {
    try {
        const collectionRef = collection(db, "performances");
        const q = query(
            collectionRef,
            where("showId", "==", showId)
        );
        const querySnapshot = await getDocs(q);
        const performances: any[] = [];
        querySnapshot.forEach((doc) => {
            performances.push({ id: doc.id, ...doc.data() });
        });
        // Sort by date in JavaScript to avoid needing composite index
        return performances.sort((a, b) => {
            const dateA = a.performanceDate?.toMillis ? a.performanceDate.toMillis() : 0;
            const dateB = b.performanceDate?.toMillis ? b.performanceDate.toMillis() : 0;
            return dateA - dateB;
        });
    } catch (error) {
        console.error("Error getting performances:", error);
        throw error;
    }
};

export const getPerformancesForCalendar = async (startDate?: Date, endDate?: Date) => {
    try {
        const collectionRef = collection(db, "performances");
        let q = query(
            collectionRef,
            where("isVisible", "==", true)
        );

        const querySnapshot = await getDocs(q);
        const performances: any[] = [];

        // Fetch performances with venue and show data joined
        for (const performanceDoc of querySnapshot.docs) {
            const performanceData = performanceDoc.data();

            // Fetch venue data
            const venueDoc = await getDoc(doc(db, "venues", performanceData.venueId));
            const venueData = venueDoc.exists() ? venueDoc.data() : {};

            // Fetch show data
            const showDoc = await getDoc(doc(db, "shows", performanceData.showId));
            const showData = showDoc.exists() ? showDoc.data() : {};

            performances.push({
                id: performanceDoc.id,
                ...performanceData,
                venue: venueData,
                show: showData
            });
        }

        // Sort by date in JavaScript to avoid needing composite index
        return performances.sort((a, b) => {
            const dateA = a.performanceDate?.toMillis ? a.performanceDate.toMillis() : 0;
            const dateB = b.performanceDate?.toMillis ? b.performanceDate.toMillis() : 0;
            return dateA - dateB;
        });
    } catch (error) {
        console.error("Error getting performances for calendar:", error);
        throw error;
    }
};

export const getNextUpcomingShow = async () => {
    try {
        console.log('[getNextUpcomingShow] Starting...');

        // Get all visible performances sorted by date
        const performances = await getPerformancesForCalendar();
        console.log('[getNextUpcomingShow] Performances from calendar:', performances);

        if (performances.length === 0) {
            console.log('[getNextUpcomingShow] No performances found');
            return null;
        }

        // Get the next upcoming performance (first in sorted list)
        const nextPerformance = performances[0];
        console.log('[getNextUpcomingShow] Next performance:', nextPerformance);
        console.log('[getNextUpcomingShow] Next performance showId:', nextPerformance.showId);

        // Fetch the show for this performance
        const showDoc = await getDoc(doc(db, "shows", nextPerformance.showId));
        console.log('[getNextUpcomingShow] Show document exists:', showDoc.exists());

        if (showDoc.exists()) {
            const showData = {
                id: showDoc.id,
                ...showDoc.data(),
                nextPerformanceDate: nextPerformance.performanceDate
            };
            console.log('[getNextUpcomingShow] Returning show data:', showData);
            return showData;
        }

        console.log('[getNextUpcomingShow] Show document not found for showId:', nextPerformance.showId);
        return null;
    } catch (error) {
        console.error("Error getting next upcoming show:", error);
        throw error;
    }
};

// ==================== STORAGE FUNCTIONS ====================

export const uploadImage = async (file: File, path: string) => {
    try {
        const storageRef = ref(storage, path);
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        return downloadURL;
    } catch (error) {
        console.error("Error uploading image:", error);
        throw error;
    }
};

export const deleteImage = async (imageUrl: string) => {
    try {
        const storageRef = ref(storage, imageUrl);
        await deleteObject(storageRef);
    } catch (error) {
        console.error("Error deleting image:", error);
        throw error;
    }
};
