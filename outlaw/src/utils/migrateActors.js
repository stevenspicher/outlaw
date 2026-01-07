// Migration script to add actors from hardcoded data to Firebase
// Run this once to populate the actors collection

import { addActor, getShows } from '../services/firebase/dbFunction';

const actorsData = [
    {
        name: "Clint",
        bio: "Clint works as a professional photographer, visual artist, and college instructor. He began doing theatre in 2010 and was instantly hooked. He has acted or directed in numerous plays at Stage III, Outlaw Theatre Productions, Opera Wyoming, and Theatre of the Poor over the past 12 years. My favorite thing about theatre is being a small part of something much bigger than myself.",
        order: 1,
        isVisible: true,
        imageNote: "Upload: clint.jpeg"
    },
    {
        name: "Heather",
        bio: "Heather has been a member of Outlaw Theatre for several years and has appeared in various shows. You may have also seen her at Stage III, most recently as Gloria in Grace & Glorie. She is thrilled to be back on stage with this wonderful group of friends, and excited to be playing Sheila Wonderly once again. When not on stage, she enjoys spending time at 'The Manor' where she is blessed to work with an amazing team of humans and the coolest kiddos around!",
        order: 2,
        isVisible: true,
        imageNote: "Upload: heather.jpeg"
    },
    {
        name: "Jason",
        bio: "Jason is a Casper native, local business owner and professional procrastinator. He is very excited to return to the role of Dean.",
        order: 3,
        isVisible: true,
        imageNote: "Upload: jason.jpeg"
    },
    {
        name: "Lorie",
        bio: "Lorie is excited to get some of the craziness in her life released by being Maria. Lorie works full-time at WCDA and is pursuing her Masters in Social Work through UW/CC. Enjoy the show and don't make Maria mad, you may find yourself cursed.",
        order: 4,
        isVisible: true,
        imageNote: "Upload: lorie.jpg"
    },
    {
        name: "Michael",
        bio: "Michael Stedillie is retired from a 41 year career as a teacher, director, forensics coach and mentor. He has occasionally acted in CC Summer Theatre and Stage III productions. Some may recall his performances on the Krampert Stage as Sancho in Man of La Mancha, as Daddy Warbucks in Annie! and as Captain Hook in Peter Pan. Michael is having a great time performing with this cast and hopes the audience has as much fun as he is.",
        order: 5,
        isVisible: true,
        imageNote: "Upload: michael.jpeg"
    },
    {
        name: "Rikki",
        bio: "Rikki is excited to be back on stage with Outlaw Theatre. Throughout the past several years she has appeared in a variety of roles with the company. When not on stage, Rikki spends her time hanging out with the best people around at Southridge Elementary and Evansville Elementary.",
        order: 6,
        isVisible: true,
        imageNote: "Upload: rikki.jpeg"
    },
    {
        name: "Tanis",
        bio: "Tanis started performing as a child and has been in numerous Stage III, Outlaw Theatre Productions, and Opera Wyoming. She teaches history at Casper College. She does all she can to keep up with her crazy kids and her (crazier) husband, Clint.",
        order: 7,
        isVisible: true,
        imageNote: "Upload: tanis.jpeg"
    }
];

// Commented out actors (set isVisible to false)
const hiddenActorsData = [
    {
        name: "Candice",
        bio: "Candice is excited to be performing again with Outlaw! She has performed in numerous local theater productions, most notably as Truvy in Steel Magnolias, Violet in 9to5, and Mother Superior in Nunsense. When not performing, she loves spending time with her wonderful husband, awesome teens, rambunctious corgi and grumpy cat.",
        order: 8,
        isVisible: false,
        imageNote: "Upload: candice.jpeg"
    },
    {
        name: "John",
        bio: "John is excited to be back on stage with the Outlaw Gang. I hope you enjoy the show and remember please keep an eye on your belongings as they may disappear during the performance. Guys gotta make a livin",
        order: 9,
        isVisible: false,
        imageNote: "Upload: john.jpeg"
    },
    {
        name: "Steven",
        bio: "Steven Spicher works as a freelance software developer in various coffee shops around Wyoming and Colorado, and spends his free time directing and acting with local theater companies. Past roles include Red (Rothko), A Streetcar Named Desire (Stanley), and The House of Blue Leaves (Artie), and director credits include Rent, Die Fledermaus, Ride the Cyclone, and A Charlie Brown Christmas. Steven hopes you enjoy this show as much as he enjoyed working with the Outlaw group to put it together.",
        order: 10,
        isVisible: false,
        imageNote: "Upload: steven.jpeg"
    },
    {
        name: "Tiana",
        bio: "Tiana is excited to share the stage with her parents once again, and the rest of her extended theatre family. She will wear many hats in this show and wants to remind you who the real Nightingale Malone is. Hint, it's not the bald guy. When not working with Outlaw, you can find Tiana galavanting with Opera Wyoming, Theatre of the Poor, and Stage III. When not at a theatre, Tiana can be found at home cuddling her fur babies. She hopes you enjoy the show!",
        order: 11,
        isVisible: false,
        imageNote: "Upload: tiana.jpeg"
    }
];

export const migrateActors = async () => {
    try {
        console.log('Starting actor migration...');

        // Get all shows to find the active one
        const shows = await getShows();

        if (shows.length === 0) {
            console.error('No shows found! Please create a show first.');
            return {
                success: false,
                message: 'No shows found. Create a show first before adding actors.'
            };
        }

        // Find the active show or use the first show
        const activeShow = shows.find(show => show.isActive) || shows[0];
        console.log(`Using show: ${activeShow.title} (ID: ${activeShow.id})`);

        const allActors = [...actorsData, ...hiddenActorsData];
        const results = [];

        for (const actor of allActors) {
            try {
                console.log(`Adding actor: ${actor.name}...`);

                const actorData = {
                    showId: activeShow.id,
                    name: actor.name,
                    bio: actor.bio,
                    order: actor.order,
                    isVisible: actor.isVisible,
                    imageUrl: '' // Will be updated when image is uploaded
                };

                const actorId = await addActor(actorData);

                results.push({
                    name: actor.name,
                    success: true,
                    id: actorId,
                    imageNote: actor.imageNote
                });

                console.log(`✓ Added ${actor.name} (ID: ${actorId})`);
                console.log(`  Note: ${actor.imageNote}`);
            } catch (error) {
                console.error(`✗ Failed to add ${actor.name}:`, error);
                results.push({
                    name: actor.name,
                    success: false,
                    error: error.message
                });
            }
        }

        console.log('\n=== Migration Complete ===');
        console.log(`Successfully added: ${results.filter(r => r.success).length} actors`);
        console.log(`Failed: ${results.filter(r => !r.success).length} actors`);
        console.log('\nNext steps:');
        console.log('1. Go to /admin');
        console.log('2. Navigate to Actors tab');
        console.log('3. Edit each actor to upload their photo');

        return {
            success: true,
            results: results,
            showUsed: activeShow.title
        };

    } catch (error) {
        console.error('Migration failed:', error);
        return {
            success: false,
            message: error.message
        };
    }
};
