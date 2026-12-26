/**
 * Textos en inglés de eventos.ts, por id. `alts` describe las fotos en el mismo
 * orden que `fotos`. Lo que no está aquí sale igual en los dos idiomas.
 */
export const eventosEn: Record<string, { name?: string; org?: string; when: string; official?: string; alts: string[] }> = {
  'supabase-cursor': {
    name: 'Supabase × Cursor Hackathon',
    org: 'Supabase and Cursor',
    when: 'Nov 6 and 7, 2025',
    alts: [
      'Audience seated in front of a screen with the Cursor Ambassadors logo',
      'Two laptops with code on a table, at night',
    ],
  },
  taws: {
    org: 'ESPOL’s TAWS Club and Startup Grind, at Ecuador Tech Week',
    when: 'Jul 11 to 18, 2026',
    alts: [
      'Agentic Scale participant badge with the name Marco',
      'ESPOL banner in the venue lobby',
      'Talk in the auditorium about how to structure a pitch',
      'List of twelve Agentic Scale teams on the auditorium screen',
    ],
  },
  'buildathon-manta': {
    org: 'OpenAI Codex Community, The Builders and ULEAM AI Club',
    official: 'Official OpenAI Build Week',
    when: 'Jul 15, 2026',
    alts: [
      'Two laptops with code on the auditorium seats, facing the stage',
      'Codex Updates slide on the auditorium screen',
    ],
  },
  'buildathon-portoviejo': {
    org: 'OpenAI Codex Community, The Builders and ULEAM AI Club',
    official: 'Official OpenAI Build Week',
    when: 'Jul 21, 2026',
    alts: [
      'Group photo of the participants at the end of the buildathon',
      'Audience in the auditorium during a buildathon talk',
      'Laptop with code, an energy drink and the event lunch',
    ],
  },
  'cursor-manta': {
    org: 'Cursor and The Builders',
    when: 'Jul 2, 2026',
    alts: [
      'Cursor and OpenAI stickers on the table, next to a coffee',
      'Laptop with stickers in front of the audience and the Cursor banner',
      'Schedule of upcoming events on the meetup screen',
    ],
  },
  'clerk-manta': {
    org: 'Clerk and The Builders',
    when: 'Jul 10, 2026',
    alts: [
      'Attendee in front of a screen with the Clerk presentation',
      'Long table full of laptops during the workshop',
      'Rolled-up Clerk T-shirts on the table',
    ],
  },
  'aws-community-day': {
    when: 'Sep 5, 2026',
    alts: [
      'Marco with the event bag in front of the AWS Community Day backdrop',
      'AWS BuilderCards board and cards on the table',
      'Marco behind the giant AWS Community Day Ecuador letters',
      'Marco’s attendee badge on top of the event bag',
      'Giant AWS Community Day Ecuador letters in the courtyard',
    ],
  },
  'devfest-quito': {
    when: 'Sep 26, 2026',
    alts: [
      'Marco next to the Google Developer Groups logo on the DevFest stage',
      'DevFest Quito 2026 cup in front of the stage',
      'Audience in a classroom during a DevFest talk',
      'GDG Quito wristband for DevFest 2026',
    ],
  },
  'astra-meetup': {
    org: 'OpenAI Codex Community, The Builders and ULEAM AI Club',
    when: 'Sep 30, 2026',
    alts: [
      'Marco next to the welcome banner with the OpenAI logo',
      'Speaker with a microphone facing the audience, under a screen',
      'Attendees at the venue during the gathering',
    ],
  },
};
