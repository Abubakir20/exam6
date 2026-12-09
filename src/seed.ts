import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { CefrLevel, PrismaClient } from '../generated/prisma/client';

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: String(process.env.DB_URI) }),
});

type SeedMeaning = {
  short: string;
  value: string;
  notes?: string;
  cefr: CefrLevel;
  props: string[];
  examples: [string, string][];
};

type SeedWord = {
  value: string;
  pos: 'noun' | 'verb' | 'adjective';
  uk: string;
  us: string;
  meanings: SeedMeaning[];
};

const words: SeedWord[] = [
  {
    value: 'abandon',
    pos: 'verb',
    uk: '/əˈbændən/',
    us: '/əˈbændən/',
    meanings: [
      {
        short: 'tashlab ketmoq',
        value: 'To leave a place, thing or person, usually for ever.',
        notes: 'tark etmoq',
        cefr: 'B2',
        props: ['Transitive', 'Neutral'],
        examples: [
          ['GENERAL', 'They had to abandon the car and walk the rest of the way.'],
        ],
      },
      {
        short: "voz kechmoq",
        value: 'To stop doing an activity before you have finished it.',
        cefr: 'C1',
        props: ['Transitive', 'Formal'],
        examples: [['BUSINESS', 'The project was abandoned because of a lack of funding.']],
      },
    ],
  },
  {
    value: 'accomplish',
    pos: 'verb',
    uk: '/əˈkʌmplɪʃ/',
    us: '/əˈkɑːmplɪʃ/',
    meanings: [
      {
        short: 'bajarmoq',
        value: 'To finish something successfully or to achieve something.',
        notes: 'amalga oshirmoq',
        cefr: 'B2',
        props: ['Transitive', 'Formal'],
        examples: [['WORK', 'We accomplished everything we set out to do.']],
      },
    ],
  },
  {
    value: 'achieve',
    pos: 'verb',
    uk: '/əˈtʃiːv/',
    us: '/əˈtʃiːv/',
    meanings: [
      {
        short: 'erishmoq',
        value: 'To succeed in finishing something or reaching an aim, especially after a lot of work.',
        notes: "qo'lga kiritmoq",
        cefr: 'B1',
        props: ['Transitive', 'Neutral'],
        examples: [
          ['STUDY', 'She achieved a high score in her final exams.'],
          ['GENERAL', 'You will never achieve anything if you do not try.'],
        ],
      },
    ],
  },
  {
    value: 'ambiguous',
    pos: 'adjective',
    uk: '/æmˈbɪɡjuəs/',
    us: '/æmˈbɪɡjuəs/',
    meanings: [
      {
        short: 'noaniq',
        value: 'Having more than one possible meaning, and therefore unclear.',
        notes: "ikki ma'noli",
        cefr: 'C1',
        props: ['Gradable', 'Formal'],
        examples: [['BUSINESS', 'The wording of the contract is deliberately ambiguous.']],
      },
    ],
  },
  {
    value: 'bargain',
    pos: 'noun',
    uk: '/ˈbɑːɡɪn/',
    us: '/ˈbɑːrɡən/',
    meanings: [
      {
        short: 'arzon xarid',
        value: 'Something bought for less than its usual price.',
        notes: 'qulay narx',
        cefr: 'B1',
        props: ['Countable', 'Informal'],
        examples: [['SHOPPING', 'At that price the jacket is a real bargain.']],
      },
      {
        short: 'kelishuv',
        value: 'An agreement between two people or groups to do something for each other.',
        cefr: 'B2',
        props: ['Countable', 'Neutral'],
        examples: [['BUSINESS', 'Both sides kept their part of the bargain.']],
      },
    ],
  },
  {
    value: 'borrow',
    pos: 'verb',
    uk: '/ˈbɒrəʊ/',
    us: '/ˈbɑːroʊ/',
    meanings: [
      {
        short: 'qarzga olmoq',
        value: 'To take and use something that belongs to someone else, and return it later.',
        notes: 'vaqtincha olmoq',
        cefr: 'A2',
        props: ['Transitive', 'Neutral'],
        examples: [['DAILY', 'Can I borrow your pen for a minute?']],
      },
    ],
  },
  {
    value: 'candid',
    pos: 'adjective',
    uk: '/ˈkændɪd/',
    us: '/ˈkændɪd/',
    meanings: [
      {
        short: 'samimiy',
        value: 'Honest and telling the truth, especially about something difficult.',
        notes: 'ochiq',
        cefr: 'C1',
        props: ['Gradable', 'Formal'],
        examples: [['CONVERSATION', 'To be candid, I did not enjoy the film at all.']],
      },
    ],
  },
  {
    value: 'curious',
    pos: 'adjective',
    uk: '/ˈkjʊəriəs/',
    us: '/ˈkjʊriəs/',
    meanings: [
      {
        short: 'qiziquvchan',
        value: 'Interested in learning about people or things around you.',
        cefr: 'B1',
        props: ['Gradable', 'Neutral'],
        examples: [['GENERAL', 'Children are naturally curious about the world.']],
      },
      {
        short: "g'alati",
        value: 'Strange and unusual.',
        cefr: 'B2',
        props: ['Gradable', 'Neutral'],
        examples: [['STORY', 'There was a curious smell coming from the kitchen.']],
      },
    ],
  },
  {
    value: 'deadline',
    pos: 'noun',
    uk: '/ˈdedlaɪn/',
    us: '/ˈdedlaɪn/',
    meanings: [
      {
        short: 'muddat',
        value: 'A time or day by which something must be done.',
        notes: 'oxirgi muddat',
        cefr: 'B1',
        props: ['Countable', 'Neutral'],
        examples: [['WORK', 'The deadline for applications is Friday.']],
      },
    ],
  },
  {
    value: 'eager',
    pos: 'adjective',
    uk: '/ˈiːɡə(r)/',
    us: '/ˈiːɡər/',
    meanings: [
      {
        short: 'ishtiyoqli',
        value: 'Wanting very much to do or have something, especially something interesting or enjoyable.',
        notes: 'intiluvchan',
        cefr: 'B2',
        props: ['Gradable', 'Neutral'],
        examples: [['GENERAL', 'The students were eager to start the new project.']],
      },
    ],
  },
  {
    value: 'knowledge',
    pos: 'noun',
    uk: '/ˈnɒlɪdʒ/',
    us: '/ˈnɑːlɪdʒ/',
    meanings: [
      {
        short: 'bilim',
        value: 'Understanding of or information about a subject that you get by experience or study.',
        cefr: 'B1',
        props: ['Uncountable', 'Neutral'],
        examples: [['STUDY', 'She has a good knowledge of English grammar.']],
      },
    ],
  },
];

const propertyCategories = [
  {
    title: 'Register',
    description: 'How formal the word is',
    exclusive: true,
    values: ['Formal', 'Neutral', 'Informal'],
  },
  {
    title: 'Gradability',
    description: 'Can the adjective have degrees',
    exclusive: true,
    values: ['Gradable', 'Non-gradable'],
  },
  {
    title: 'Countability',
    description: 'Can the noun be counted',
    exclusive: true,
    values: ['Countable', 'Uncountable'],
  },
  {
    title: 'Transitivity',
    description: 'Does the verb take an object',
    exclusive: true,
    values: ['Transitive', 'Intransitive'],
  },
];

async function language(title: string, native_title: string, short_code: string) {
  return db.languages.upsert({
    where: { short_code },
    update: {},
    create: { title, native_title, short_code },
  });
}

async function main() {
  const en = await language('English', 'English', 'en');
  const uz = await language('Uzbek', "O'zbekcha", 'uz');

  const posData = [
    { title: 'noun', short_title: 'n.', description: 'A word that names a person, place, thing or idea.' },
    { title: 'verb', short_title: 'v.', description: 'A word that describes an action, state or experience.' },
    { title: 'adjective', short_title: 'adj.', description: 'Describes or adds detail to a noun.' },
  ];
  const pos: Record<string, number> = {};
  for (const [i, p] of posData.entries()) {
    const found =
      (await db.part_of_speech.findFirst({ where: { language_id: en.id, title: p.title } })) ??
      (await db.part_of_speech.create({ data: { ...p, language_id: en.id, position: i + 1 } }));
    pos[p.title] = found.id;
  }

  const pronCategories: Record<string, number> = {};
  for (const [i, c] of [
    { title: 'UK', description: 'British English' },
    { title: 'US', description: 'American English' },
  ].entries()) {
    const found =
      (await db.pronuncation_categoies.findFirst({ where: { language_id: en.id, title: c.title } })) ??
      (await db.pronuncation_categoies.create({ data: { ...c, language_id: en.id, position: i + 1 } }));
    pronCategories[c.title] = found.id;
  }

  const props: Record<string, number> = {};
  for (const [i, c] of propertyCategories.entries()) {
    const category =
      (await db.property_categories.findFirst({ where: { language_id: en.id, title: c.title } })) ??
      (await db.property_categories.create({
        data: {
          language_id: en.id,
          title: c.title,
          description: c.description,
          is_mutually_exclusive: c.exclusive,
          position: i + 1,
        },
      }));
    for (const [j, value] of c.values.entries()) {
      const property =
        (await db.properties.findFirst({ where: { category_id: category.id, value } })) ??
        (await db.properties.create({ data: { category_id: category.id, value, position: j + 1 } }));
      props[value] = property.id;
    }
  }

  const dictionary =
    (await db.dictionaries.findFirst({
      where: { source_language_id: en.id, target_language_id: uz.id },
    })) ??
    (await db.dictionaries.create({
      data: {
        title: 'English–Uzbek',
        description: 'Everyday and academic English words with Uzbek translations.',
        source_language_id: en.id,
        target_language_id: uz.id,
      },
    }));

  let added = 0;
  for (const w of words) {
    const normalized_value = w.value.toLowerCase();
    const exists = await db.words.findFirst({
      where: { dictionary_id: dictionary.id, part_of_speech_id: pos[w.pos], normalized_value },
    });
    if (exists) continue;

    await db.$transaction([
      db.words.create({
        data: {
          dictionary_id: dictionary.id,
          part_of_speech_id: pos[w.pos],
          value: w.value,
          normalized_value,
          pronunciations: {
            create: [
              { category_id: pronCategories.UK, value: w.uk },
              { category_id: pronCategories.US, value: w.us },
            ],
          },
          meanings: {
            create: w.meanings.map((m, i) => ({
              short_value: m.short,
              value: m.value,
              normalized_value: m.value.toLowerCase(),
              notes: m.notes,
              cefr_level: m.cefr,
              position: i + 1,
              examples: { create: m.examples.map(([usage, value]) => ({ usage, value })) },
              meaningProperties: { create: m.props.map((p) => ({ property_id: props[p] })) },
            })),
          },
        },
      }),
      db.dictionaries.update({
        where: { id: dictionary.id },
        data: { word_count: { increment: 1 } },
      }),
    ]);
    added++;
  }

  console.log(`Seed done: ${added} words added, ${words.length - added} already existed`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
