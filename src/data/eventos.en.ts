/**
 * Textos en inglés de eventos.ts, por id. `alts` describe las fotos en el mismo
 * orden que `fotos`. Lo que no está aquí sale igual en los dos idiomas.
 */
export const eventosEn: Record<string, { name?: string; org?: string; when: string; official?: string; alts: string[] }> = {
  'supabase-cursor': {
    name: 'Supabase × Cursor Hackathon',
    org: 'Supabase and Cursor',
    when: 'Nov 6 and 7, 2025',
    alts: ['Audience seated in front of a screen with the Cursor Ambassadors logo', 'Two laptops with code on a table, at night', 'Cursor screen with a notice for a 20 dollar credit'],
  },
  taws: {
    org: 'ESPOL’s TAWS Club and Startup Grind, at Ecuador Tech Week',
    when: 'Jul 11 to 18, 2026',
    alts: [
      'Marco and two teammates working in a room at ESPOL',
      'Agentic Scale participant badge with the name Marco',
      'Agentic Scale banner at the event entrance',
      'Talk in the auditorium about how to structure a pitch',
    ],
  },
  'buildathon-manta': {
    org: 'OpenAI Codex Community, The Builders and ULEAM AI Club',
    official: 'Official OpenAI Build Week',
    when: 'Jul 15, 2026',
    alts: [
      'Two laptops with code on the auditorium seats, facing the stage',
      'Talk with the Codex Updates slide on the screen',
      'PUCE Manabí sign at the campus entrance',
      'Registration table with the ULEAM AI Club flag',
    ],
  },
  'buildathon-portoviejo': {
    org: 'OpenAI Codex Community, The Builders and ULEAM AI Club',
    official: 'Official OpenAI Build Week',
    when: 'Jul 21, 2026',
    alts: [
      'Group photo of the participants at the end of the buildathon',
      'Laptop with code, an energy drink and the event lunch',
      'Hallway on the PUCE campus in Portoviejo',
      'Two open laptops during the opening talk',
    ],
  },
  'cursor-manta': {
    org: 'Cursor and The Builders',
    when: 'Jul 2, 2026',
    alts: [
      'Speaker next to the Cursor banner, facing the audience',
      'Cursor and OpenAI stickers on the table, next to a coffee',
      'Full room during the Cursor presentation',
      'The speaker points at the screen during the demo',
    ],
  },
  'clerk-manta': {
    org: 'Clerk and The Builders',
    when: 'Jul 10, 2026',
    alts: [
      'Attendees with laptops watching the Clerk demo',
      'Talk on the Clerk Manta Meetup stage',
      'Long table full of laptops during the workshop',
      'Clerk Manta Meetup banner next to the stage',
    ],
  },
  'aws-community-day': {
    when: 'Sep 5, 2026',
    alts: [
      'Marco with the event bag in front of the AWS Community Day backdrop',
      'AWS BuilderCards board and cards on the table',
      'Giant AWS Community Day Ecuador letters in the courtyard',
      'Slide about AWS services for building agents',
    ],
  },
  'devfest-quito': {
    when: 'Sep 26, 2026',
    alts: [
      'Marco next to the Google Developer Groups logo on the DevFest stage',
      'DevFest Quito 2026 cup in front of the stage',
      'Marco with a service robot on campus',
      'DevFest cup and wristband in the USFQ gardens',
    ],
  },
};
