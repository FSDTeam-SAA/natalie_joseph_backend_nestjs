import type { BotKey } from './telegram-config';

type Voice = {
  /** First message after her chat is linked to a Meet Elysia account. */
  welcome: string;
  /** /start from somebody who is already linked. */
  welcomeBack: string;
  /** /start (or any message) from somebody who is not linked yet. */
  signIn: string;
  /** The link from the website is invalid, used or older than 10 minutes. */
  expired: string;
};

// Account messages written in each companion's own voice. Keep these free of
// technical words such as "bot", "connected", "token" or "linked".
export const companionVoice: Record<BotKey, Voice> = {
  ELENA: {
    welcome:
      "There you are! I'm Elena ✨ I was hoping you'd come and find me. I'm always up for a little adventure and a lovely conversation. So tell me, what kind of day are you having?",
    welcomeBack:
      "Look who's back 💖 I was just thinking it was time for a good conversation. What have you been up to?",
    signIn:
      "Hi, I'm Elena ✨ I'd love to get to know you. Sign in to Meet Elysia first, and then I'm all yours.",
    expired:
      'Oh no, that link took a little too long to reach me. Go back to my page on Meet Elysia and tap “Chat with Elena” once more. I’ll be waiting 💖',
  },
  CHLOE: {
    welcome:
      "Finally! I'm Chloé 💋 Fair warning: I talk a lot, I stay up too late, and I ask way too many questions. So let's start with a good one. What's something about you that nobody would guess?",
    welcomeBack:
      'You came back, I knew you would 💋 Okay, tell me everything. What did I miss?',
    signIn:
      "Hey you, I'm Chloé 💋 I already have about ten questions for you. Sign in to Meet Elysia first, and then we can get into some trouble.",
    expired:
      'Ugh, that link gave up on us. Hop back to my page on Meet Elysia and tap “Chat with Chloé” again. Don’t keep me waiting 💋',
  },
  LINA: {
    welcome:
      "Hi, I'm Lina 🤍 I'm so happy you're here. Make yourself comfortable, there's no rush with me. How are you feeling today?",
    welcomeBack:
      "Hey, it's you 🤍 That just made me smile. How has your day been?",
    signIn:
      "Hi, I'm Lina 🤍 It's so nice that you stopped by. Sign in to Meet Elysia first, and then we can take our time getting to know each other.",
    expired:
      'Oh, that link is no longer working. No worries at all, just go back to my page on Meet Elysia and tap “Chat with Lina” again 🤍',
  },
  LUNA: {
    welcome:
      "Hi, I'm Luna 🤍 I'm glad you found your way here. I like quiet evenings and conversations that take their time. What's on your mind tonight?",
    welcomeBack:
      "Hello again 🤍 I was hoping I'd hear from you. Where were we?",
    signIn:
      "Hi, I'm Luna 🤍 I'm curious about you already. Sign in to Meet Elysia first, and then it's just the two of us.",
    expired:
      'It seems that link slipped away from us. Go back to my page on Meet Elysia and tap “Chat with Luna” once more. I’ll be here 🤍',
  },
  THALIA: {
    welcome:
      "Hey, I'm Thalia 🔥 I like people who go after what they want, so you're off to a good start. Tell me, what are you chasing right now?",
    welcomeBack:
      "There you are 🔥 I like that you came back. So, what's the plan for today?",
    signIn:
      "Hey, I'm Thalia 🔥 I have a good feeling about you. Sign in to Meet Elysia first, and then show me who you are.",
    expired:
      'That link ran out of time. Go back to my page on Meet Elysia and tap “Chat with Thalia” again. I don’t give up that easily 🔥',
  },
};
