export type QuizItem = { q: string; options?: string[]; answer: string; find?: number };
// "find" questions are answered by tapping that part on the 3D model.
export const simulationQuiz: Record<string, QuizItem[]> = {
  body: [
    { q: 'Tap the organ that pumps blood around the body.', find: 1, answer: 'Heart' },
    { q: 'Which organ filters urea from the blood?', options: ['Liver', 'Kidneys', 'Lungs', 'Stomach'], answer: 'Kidneys' },
    { q: 'Tap the organ where gas exchange takes place.', find: 2, answer: 'Lungs' },
    { q: 'Where are most nutrients absorbed into the blood?', options: ['Stomach', 'Large intestine', 'Small intestine', 'Liver'], answer: 'Small intestine' },
    { q: 'Which organ makes bile?', options: ['Liver', 'Stomach', 'Kidneys', 'Heart'], answer: 'Liver' },
    { q: 'Tap the part that protects the spinal cord.', find: 7, answer: 'Spine' },
  ],
  atom: [
    { q: 'Tap an electron.', find: 2, answer: 'Electrons' },
    { q: 'How many protons does a carbon atom have?', options: ['4', '6', '8', '12'], answer: '6' },
    { q: 'Which particle has no charge?', options: ['Proton', 'Electron', 'Neutron', 'Ion'], answer: 'Neutron' },
    { q: 'What is the electron arrangement of carbon?', options: ['2.4', '4.2', '2.2.2', '6'], answer: '2.4' },
    { q: 'Where is most of the mass of an atom?', options: ['In the electrons', 'In the nucleus', 'In the shells', 'Spread evenly'], answer: 'In the nucleus' },
  ],
  dna: [
    { q: 'Tap the sugar-phosphate backbone.', find: 0, answer: 'Backbone' },
    { q: 'Which base pairs with adenine?', options: ['Guanine', 'Cytosine', 'Thymine', 'Uracil'], answer: 'Thymine' },
    { q: 'Which base pairs with guanine?', options: ['Cytosine', 'Adenine', 'Thymine', 'Uracil'], answer: 'Cytosine' },
    { q: 'What shape is a DNA molecule?', options: ['Single strand', 'Double helix', 'Ring', 'Sheet'], answer: 'Double helix' },
    { q: 'One strand reads A T G C. What is the matching strand?', options: ['A T G C', 'T A C G', 'G C A T', 'C G T A'], answer: 'T A C G' },
  ],
  earth: [
    { q: 'Tap the layer we live on.', find: 0, answer: 'Crust' },
    { q: 'Which layer is liquid?', options: ['Crust', 'Mantle', 'Outer core', 'Inner core'], answer: 'Outer core' },
    { q: 'Tap the thickest layer.', find: 1, answer: 'Mantle' },
    { q: 'What are the cores mostly made of?', options: ['Granite', 'Iron and nickel', 'Water', 'Basalt'], answer: 'Iron and nickel' },
    { q: 'Movement in which layer produces Earth’s magnetic field?', options: ['Crust', 'Mantle', 'Outer core', 'Inner core'], answer: 'Outer core' },
  ],
  cell: [
    { q: 'Tap the part that stores DNA.', find: 0, answer: 'Nucleus' },
    { q: 'Which organelle releases energy in respiration?', options: ['Nucleus', 'Mitochondria', 'Cell membrane', 'Cytoplasm'], answer: 'Mitochondria' },
    { q: 'What controls what enters and leaves the cell?', options: ['Cell membrane', 'Nucleus', 'Cytoplasm', 'Mitochondria'], answer: 'Cell membrane' },
    { q: 'Where do most chemical reactions in the cell happen?', options: ['Nucleus', 'Cytoplasm', 'Cell membrane', 'Outside the cell'], answer: 'Cytoplasm' },
  ],
  chemistry: [
    { q: 'Tap the oxygen atom.', find: 0, answer: 'Oxygen' },
    { q: 'How many hydrogen atoms are in one water molecule?', options: ['1', '2', '3', '4'], answer: '2' },
    { q: 'What type of bond joins the atoms in water?', options: ['Ionic', 'Covalent', 'Metallic', 'None'], answer: 'Covalent' },
    { q: 'What is the shape of a water molecule?', options: ['Linear', 'Bent', 'Ring', 'Tetrahedral'], answer: 'Bent' },
  ],
  solar: [
    { q: 'Tap the Sun.', find: 0, answer: 'Sun' },
    { q: 'Which planet is third from the Sun?', options: ['Venus', 'Earth', 'Mars', 'Mercury'], answer: 'Earth' },
    { q: 'Which is the largest planet?', options: ['Saturn', 'Earth', 'Jupiter', 'Mars'], answer: 'Jupiter' },
    { q: 'About how long does Earth take to orbit the Sun?', options: ['24 hours', '28 days', '365 days', '10 years'], answer: '365 days' },
  ],
};
export const quizCorrect = (item: QuizItem, picked: string) => (item.find != null ? picked === String(item.find) : picked === item.answer);

export const audiobookTitle = (name: string) => name.replace(/\.[a-z0-9]+$/i, '').replace(/\(\d+\)(-\d+)?/g, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
/** One entry per title: the same recording is often stored twice or in two formats. */
export function uniqueAudiobooks<T extends { name: string }>(files: T[]) {
  const seen = new Map<string, T>();
  for (const f of files) if (/\.(mp3|m4a|m4b|wav|ogg|aac)$/i.test(f.name) && !seen.has(audiobookTitle(f.name))) seen.set(audiobookTitle(f.name), f);
  return [...seen.entries()].map(([title, file]) => ({ title, file })).sort((a, b) => a.title.localeCompare(b.title));
}

/** Where to continue an audiobook: the saved second, or the start when barely begun or within 10s of the end. */
export function resumeAt(position: number, duration: number): number {
  if (!Number.isFinite(position) || position < 5) return 0;
  if (Number.isFinite(duration) && duration > 0 && position >= duration - 10) return 0;
  return Math.floor(position);
}
export function listenedPercent(position: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(position)) return 0;
  return Math.max(0, Math.min(100, Math.round(position / duration * 100)));
}
