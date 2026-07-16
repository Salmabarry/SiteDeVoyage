-- ============================================
-- Données de démonstration
-- (les utilisateurs sont créés par init-db.js car
--  les mots de passe doivent être hachés avec bcrypt)
-- ============================================
USE site_voyage;

INSERT INTO destinations (id, nom, pays, ville, description, image_principale) VALUES
(1, 'Paris, Ville Lumière', 'France', 'Paris',
 'Capitale mondiale de l''art et de la gastronomie : la tour Eiffel, le Louvre, Montmartre et les croisières sur la Seine vous attendent.',
 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900&q=80'),
(2, 'Dubaï Futuriste', 'Émirats Arabes Unis', 'Dubaï',
 'Gratte-ciels vertigineux, plages de sable fin, safaris dans le désert et centres commerciaux démesurés : Dubaï ne dort jamais.',
 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&q=80'),
(3, 'Zanzibar Paradisiaque', 'Tanzanie', 'Zanzibar',
 'Eaux turquoise, plages de rêve, Stone Town et ses épices : l''île de Zanzibar est le joyau de l''océan Indien.',
 'https://images.unsplash.com/photo-1505881502353-a1986add3762?w=900&q=80'),
(4, 'Marrakech Impériale', 'Maroc', 'Marrakech',
 'La ville rouge : souks animés, place Jemaa el-Fna, jardins Majorelle et riads authentiques au pied de l''Atlas.',
 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=900&q=80'),
(5, 'Bali Enchanteresse', 'Indonésie', 'Denpasar',
 'Rizières en terrasses, temples sacrés, plages de surf et bien-être : Bali est l''île des dieux.',
 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900&q=80'),
(6, 'New York City', 'États-Unis', 'New York',
 'La ville qui ne dort jamais : Times Square, Central Park, la statue de la Liberté et Broadway.',
 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=900&q=80'),
(7, 'Istanbul Millénaire', 'Turquie', 'Istanbul',
 'Entre Europe et Asie : Sainte-Sophie, la Mosquée Bleue, le Grand Bazar et les croisières sur le Bosphore.',
 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=900&q=80'),
(8, 'Le Cap Majestueux', 'Afrique du Sud', 'Le Cap',
 'La montagne de la Table, les vignobles, la route des Jardins et les pingouins de Boulders Beach.',
 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=900&q=80');

INSERT INTO photos_destinations (destination_id, url, legende) VALUES
(1, 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=900&q=80', 'Le Louvre au coucher du soleil'),
(1, 'https://images.unsplash.com/photo-1431274172761-fca41d930114?w=900&q=80', 'La tour Eiffel'),
(2, 'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=900&q=80', 'Le désert aux portes de Dubaï'),
(3, 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=900&q=80', 'Plongée dans l''océan Indien'),
(4, 'https://images.unsplash.com/photo-1489493585363-d69421e0edd3?w=900&q=80', 'Les souks de la médina'),
(5, 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=900&q=80', 'Temple balinais'),
(6, 'https://images.unsplash.com/photo-1522083165195-3424ed129620?w=900&q=80', 'Manhattan vue du ciel'),
(7, 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=900&q=80', 'La Mosquée Bleue'),
(8, 'https://images.unsplash.com/photo-1576485375217-d6a95e34d043?w=900&q=80', 'La montagne de la Table');

INSERT INTO offres (destination_id, titre, description, type_voyage, prix_par_personne, date_depart, date_retour, places_disponibles, image) VALUES
(1, 'Escapade romantique à Paris — 5 jours', 'Vol + hôtel 4★ au cœur de Paris, croisière sur la Seine et dîner à Montmartre inclus.', 'vacances', 583000, '2026-09-14', '2026-09-19', 16, 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900&q=80'),
(1, 'Paris Affaires — formule executive 3 jours', 'Hôtel 5★ quartier La Défense, transferts privés et salle de réunion à disposition.', 'affaires', 819000, '2026-10-05', '2026-10-08', 10, 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=900&q=80'),
(2, 'Dubaï Luxe — 7 jours en 5 étoiles', 'Palace face à Burj Khalifa, safari désert VIP, dîner croisière et accès plage privée.', 'luxe', 1572000, '2026-11-10', '2026-11-17', 12, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&q=80'),
(2, 'Dubaï en famille — parcs et découvertes', 'Aquaventure, IMG World, hôtel familial avec club enfants. Vols et demi-pension inclus.', 'famille', 884000, '2026-12-20', '2026-12-27', 20, 'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=900&q=80'),
(3, 'Zanzibar All Inclusive — 8 jours', 'Resort les pieds dans l''eau, excursion Stone Town, sortie dauphins et snorkeling à Mnemba.', 'vacances', 753000, '2026-08-22', '2026-08-30', 18, 'https://images.unsplash.com/photo-1505881502353-a1986add3762?w=900&q=80'),
(3, 'Aventure Zanzibar & Safari Selous', 'Combiné safari 3 jours dans la réserve de Selous + 4 jours plage à Zanzibar.', 'aventure', 1238000, '2026-09-05', '2026-09-12', 8, 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=900&q=80'),
(4, 'Marrakech authentique — riad & désert', 'Riad dans la médina, excursion vallée de l''Ourika et nuit sous tente berbère à Agafay.', 'aventure', 472000, '2026-10-15', '2026-10-20', 14, 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=900&q=80'),
(4, 'Marrakech en famille — 6 jours', 'Club hôtel avec piscines, jardin Majorelle, balade à dos de chameau pour petits et grands.', 'famille', 445000, '2026-08-10', '2026-08-16', 22, 'https://images.unsplash.com/photo-1489493585363-d69421e0edd3?w=900&q=80'),
(5, 'Bali Zen — yoga et rizières, 10 jours', 'Ubud et Canggu : retraite yoga, visite des temples, cascade de Tegenungan et spa balinais.', 'vacances', 976000, '2026-09-20', '2026-09-30', 15, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900&q=80'),
(6, 'New York City Break — 6 jours', 'Hôtel à Manhattan, pass observatoires (Empire State + Top of the Rock) et comédie musicale à Broadway.', 'vacances', 1146000, '2026-11-25', '2026-12-01', 12, 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=900&q=80'),
(7, 'Istanbul découverte — 5 jours', 'Hôtel à Sultanahmet, guide francophone, croisière sur le Bosphore et hammam traditionnel.', 'vacances', 419000, '2026-08-18', '2026-08-23', 20, 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=900&q=80'),
(8, 'Le Cap grandeur nature — 9 jours', 'Montagne de la Table, cap de Bonne-Espérance, route des vins et observation des baleines à Hermanus.', 'aventure', 1061000, '2026-10-01', '2026-10-10', 10, 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=900&q=80');
