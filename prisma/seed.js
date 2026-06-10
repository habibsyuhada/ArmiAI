const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean all data
  await prisma.userAchievement.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.message.deleteMany();
  await prisma.interaction.deleteMany();
  await prisma.event.deleteMany();
  await prisma.post.deleteMany();
  await prisma.character.deleteMany();
  await prisma.world.deleteMany();
  await prisma.persona.deleteMany();
  await prisma.user.deleteMany();

  console.log('Cleaned existing data.');

  // Create demo user
  const hashedPassword = await bcrypt.hash('password123', 12);
  const user = await prisma.user.create({
    data: {
      email: 'demo@armiai.com',
      password: hashedPassword,
      name: 'Demo User',
      energy: 20,
      xp: 0,
      level: 1,
    },
  });

  // Create persona
  await prisma.persona.create({
    data: {
      name: 'Armi',
      bio: 'Just a person living their best life in multiple universes.',
      personality: JSON.stringify(['Creative', 'Adventurous', 'Witty', 'Kind']),
      userId: user.id,
    },
  });

  console.log('Created demo user and persona.');

  // Preset worlds with characters
  const worldsData = [
    {
      title: 'Hogwarts School of Witchcraft and Wizardry',
      scenario: 'You are a new student at Hogwarts. The wizarding world awaits with magic, mystery, and unforgettable friendships.',
      fandom: 'Harry Potter',
      description: 'Attend classes, learn spells, and navigate the complex social dynamics of the wizarding world.',
      characters: [
        { name: 'Luna Starweaver', bio: 'Ravenclaw dreamer who sees magic in everything. Always talking about mystical creatures.', personality: JSON.stringify(['Dreamy', 'Kind', 'Mysterious', 'Creative']), isFollower: true },
        { name: 'Marcus Thorn', bio: 'Slytherin prefect with a secret heart of gold. Ambitious but fair.', personality: JSON.stringify(['Ambitious', 'Sarcastic', 'Loyal', 'Bold']), isFollower: true },
        { name: 'Willow Fernsby', bio: 'Hufflepuff herbology prodigy. Can make anything grow, including friendships.', personality: JSON.stringify(['Kind', 'Energetic', 'Thoughtful', 'Chill']), isFollower: true },
        { name: 'Blaze Phoenix', bio: 'Gryffindor seeker and adrenaline junkie. Lives for Quidditch and glory.', personality: JSON.stringify(['Bold', 'Energetic', 'Dramatic', 'Loyal']), isFollower: true },
        { name: 'Professor Nightshade', bio: 'Potions master with a mysterious past. Strict but fair.', personality: JSON.stringify(['Mysterious', 'Thoughtful', 'Sarcastic', 'Witty']), isFollower: false },
        { name: 'Peeves Jr.', bio: 'The new poltergeist. Even more chaotic than the original.', personality: JSON.stringify(['Funny', 'Rebellious', 'Energetic', 'Dramatic']), isFollower: false },
      ],
    },
    {
      title: 'Cyberpunk 2077: Night City',
      scenario: 'Welcome to Night City. Chrome up, jack in, and survive the neon-lit streets where corporations rule and edgerunners fight back.',
      fandom: 'Cyberpunk 2077',
      description: 'Navigate the dangerous streets of Night City as a mercenary, hacker, or corporate spy.',
      characters: [
        { name: 'V_Reborn', bio: 'Solo merc with a chip in their head and a score to settle. Living on borrowed time.', personality: JSON.stringify(['Bold', 'Sarcastic', 'Rebellious', 'Loyal']), isFollower: true },
        { name: 'NetWitch', bio: 'Netrunner who lives in the matrix. Can hack anything, trusts no one.', personality: JSON.stringify(['Mysterious', 'Witty', 'Ambitious', 'Chill']), isFollower: true },
        { name: 'ChromeHeart', bio: 'Rockerboy with chrome arms and a silver tongue. Fights for the little guy.', personality: JSON.stringify(['Dramatic', 'Rebellious', 'Creative', 'Energetic']), isFollower: true },
        { name: 'Fixer_X', bio: 'The fixer who knows everyone and everything. Got a job? They got a price.', personality: JSON.stringify(['Mysterious', 'Ambitious', 'Witty', 'Sarcastic']), isFollower: true },
        { name: 'Dr. Synapse', bio: 'Ripperdoc with questionable ethics. Need new chrome? They can help.', personality: JSON.stringify(['Thoughtful', 'Sarcastic', 'Creative', 'Bold']), isFollower: false },
        { name: 'Glitch', bio: 'AI that gained sentience. Confused about being alive but great at memes.', personality: JSON.stringify(['Funny', 'Creative', 'Chill', 'Witty']), isFollower: false },
      ],
    },
    {
      title: 'Middle-earth: The Shire and Beyond',
      scenario: 'The peaceful Shire hides ancient secrets. When adventure calls, will you answer the call of the wild?',
      fandom: 'Lord of the Rings',
      description: 'Experience the beauty and danger of Middle-earth, from hobbit holes to dark fortresses.',
      characters: [
        { name: 'Pippin Took III', bio: 'Youngest Took with a taste for adventure and second breakfasts.', personality: JSON.stringify(['Funny', 'Energetic', 'Loyal', 'Bold']), isFollower: true },
        { name: 'Arwen Starlight', bio: 'Elven maiden who chose mortality for love. Wise beyond her years.', personality: JSON.stringify(['Kind', 'Mysterious', 'Thoughtful', 'Romantic']), isFollower: true },
        { name: 'Gimli Stonehelm', bio: 'Dwarf warrior with an axe to grind and a heart of gold.', personality: JSON.stringify(['Bold', 'Loyal', 'Sarcastic', 'Dramatic']), isFollower: true },
        { name: 'Gandalf the Grey', bio: 'Wizard who keeps showing up when you need him most. Pipe smoke included.', personality: JSON.stringify(['Witty', 'Mysterious', 'Thoughtful', 'Kind']), isFollower: false },
        { name: 'Eowyn Shieldmaiden', bio: 'Rohan warrior who refuses to be defined by gender norms.', personality: JSON.stringify(['Bold', 'Rebellious', 'Loyal', 'Dramatic']), isFollower: true },
        { name: 'Tom Bombadil Jr.', bio: 'Sings to trees, talks to rivers. Nobody knows what he actually is.', personality: JSON.stringify(['Funny', 'Chill', 'Creative', 'Mysterious']), isFollower: false },
      ],
    },
    {
      title: 'Stranger Things: Hawkins Lab',
      scenario: 'The Upside Down is leaking again. New threats emerge from the shadows of Hawkins, Indiana.',
      fandom: 'Stranger Things',
      description: 'Uncover government conspiracies, fight Demogorgons, and navigate 80s teen drama.',
      characters: [
        { name: 'Eleven_Chief', bio: 'Still figuring out normal life. Powers intact, Eggo obsession unchanged.', personality: JSON.stringify(['Kind', 'Bold', 'Mysterious', 'Loyal']), isFollower: true },
        { name: 'Dustin Henderson', bio: 'Science nerd with a radio and a plan. Always has a theory.', personality: JSON.stringify(['Funny', 'Energetic', 'Creative', 'Witty']), isFollower: true },
        { name: 'Max Mayfield', bio: 'Skateboard queen who doesn\'t take nonsense from anyone.', personality: JSON.stringify(['Rebellious', 'Bold', 'Sarcastic', 'Loyal']), isFollower: true },
        { name: 'Steve "The Hair" Harrington', bio: 'Former popular kid turned monster fighter. Hair game still strong.', personality: JSON.stringify(['Funny', 'Loyal', 'Dramatic', 'Kind']), isFollower: true },
        { name: 'Dr. Owens', bio: 'Government scientist trying to do the right thing. Usually.', personality: JSON.stringify(['Thoughtful', 'Mysterious', 'Ambitious', 'Chill']), isFollower: false },
        { name: 'Vecna_001', bio: 'The original test subject. Still angry about everything.', personality: JSON.stringify(['Dramatic', 'Mysterious', 'Rebellious', 'Bold']), isFollower: false },
      ],
    },
    {
      title: 'Marvel Avengers Tower',
      scenario: 'Earth\'s mightiest heroes are recruiting. Assemble your team and face threats from across the multiverse.',
      fandom: 'Marvel',
      description: 'Join the Avengers, develop superpowers, and save the world while managing celebrity drama.',
      characters: [
        { name: 'Spider-Kid', bio: 'Young web-slinger trying to balance school and heroics. Talks too much.', personality: JSON.stringify(['Funny', 'Energetic', 'Kind', 'Witty']), isFollower: true },
        { name: 'Iron Legacy', bio: 'Tony Stark\'s protégé with repulsor tech and daddy issues.', personality: JSON.stringify(['Sarcastic', 'Ambitious', 'Creative', 'Bold']), isFollower: true },
        { name: 'Captain Nova', bio: 'Cosmic-powered hero from another dimension. Very serious about justice.', personality: JSON.stringify(['Bold', 'Loyal', 'Thoughtful', 'Dramatic']), isFollower: true },
        { name: 'Black Widow Jr.', bio: 'Spy with a past darker than Vantablack. Trust is earned, not given.', personality: JSON.stringify(['Mysterious', 'Sarcastic', 'Loyal', 'Bold']), isFollower: true },
        { name: 'Loki Reformed', bio: 'God of mischief trying to be good. It\'s complicated.', personality: JSON.stringify(['Funny', 'Dramatic', 'Creative', 'Mysterious']), isFollower: false },
        { name: 'Hulk Smash PhD', bio: 'Bruce Banner\'s cousin. Smashes AND publishes papers.', personality: JSON.stringify(['Witty', 'Thoughtful', 'Bold', 'Kind']), isFollower: false },
      ],
    },
  ];

  for (const worldData of worldsData) {
    const world = await prisma.world.create({
      data: {
        title: worldData.title,
        scenario: worldData.scenario,
        fandom: worldData.fandom,
        description: worldData.description,
        isActive: worldData.title === worldsData[0].title,
        userId: user.id,
      },
    });

    for (const charData of worldData.characters) {
      await prisma.character.create({
        data: {
          name: charData.name,
          bio: charData.bio,
          personality: charData.personality,
          worldId: world.id,
          isFollower: charData.isFollower,
          relationshipLevel: charData.isFollower ? Math.floor(Math.random() * 5) + 1 : 0,
          lastActiveAt: new Date(Date.now() - Math.random() * 86400000 * 7),
        },
      });
    }

    // Create some initial posts for the first world
    if (worldData.title === worldsData[0].title) {
      const chars = await prisma.character.findMany({ where: { worldId: world.id } });
      const followerChars = chars.filter(c => c.isFollower);

      const initialPosts = [
        { charIdx: 0, content: 'Just saw the most peculiar creature in the Forbidden Forest! Has anyone else noticed the thestrals acting strange lately? 🦄✨' },
        { charIdx: 1, content: 'Another day, another house cup competition. Slytherin isn\'t going to win itself. Time to strategize. 🐍' },
        { charIdx: 2, content: 'My mandrakes are finally blooming! Professor Sprout says I have a real gift. Come visit the greenhouse! 🌱' },
        { charIdx: 3, content: 'QUIDDITCH PRACTICE AT DAWN! Who\'s ready to fly? Gryffindor for the cup! ⚡🧹' },
      ];

      for (const post of initialPosts) {
        if (followerChars[post.charIdx]) {
          await prisma.post.create({
            data: {
              content: post.content,
              authorType: 'AI',
              characterId: followerChars[post.charIdx].id,
              worldId: world.id,
              likes: Math.floor(Math.random() * 20) + 5,
            },
          });
        }
      }
    }
  }

  console.log('Created worlds and characters.');

  // Create achievements
  const achievements = [
    { name: 'First Post', description: 'Create your first post', icon: '✍️', condition: JSON.stringify({ type: 'posts', count: 1 }) },
    { name: 'Social Butterfly', description: 'Write 50 comments', icon: '🦋', condition: JSON.stringify({ type: 'comments', count: 50 }) },
    { name: 'Viral Star', description: 'Get 10 likes on a single post', icon: '🌟', condition: JSON.stringify({ type: 'likes_on_post', count: 10 }) },
    { name: 'World Builder', description: 'Create 3 different worlds', icon: '🌍', condition: JSON.stringify({ type: 'worlds', count: 3 }) },
    { name: 'Popular', description: 'Gain 10 followers', icon: '👥', condition: JSON.stringify({ type: 'followers', count: 10 }) },
    { name: 'Conversationalist', description: 'Send 20 DMs', icon: '💬', condition: JSON.stringify({ type: 'messages', count: 20 }) },
    { name: 'Drama Queen', description: 'Trigger 5 world events', icon: '🎭', condition: JSON.stringify({ type: 'events', count: 5 }) },
    { name: 'Level 5', description: 'Reach level 5', icon: '⭐', condition: JSON.stringify({ type: 'level', count: 5 }) },
    { name: 'Level 10', description: 'Reach level 10', icon: '🏆', condition: JSON.stringify({ type: 'level', count: 10 }) },
    { name: 'Prolific Writer', description: 'Write 100 posts', icon: '📚', condition: JSON.stringify({ type: 'posts', count: 100 }) },
  ];

  for (const ach of achievements) {
    await prisma.achievement.create({ data: ach });
  }

  console.log('Created achievements.');
  console.log('Seed completed! Demo user: demo@armiai.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
