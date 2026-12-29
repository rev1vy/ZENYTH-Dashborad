import portrait from "./assets/portrait.webp"
import Ryu9 from "./assets/Ryu9.webp"
import Hexa from "./assets/Hexa.webp"
import PixelParry from "./assets/PixelParry.webp"
import Mirai from "./assets/Mirai.webp"
import NovaStrike from "./assets/NovaStrike.webp"
import Kairo from "./assets/Kairo.webp"
import { trial, type Dashboard, type Identity } from "./data"
import warmup from "./assets/warmup.webp"
import queue from "./assets/queue.webp"
const me: Identity = {
  avatarUrl: portrait,
  name: "Clumsypotato",
  id: "ZN-0042",
  membership: "Full member",
  status: "Online",
  division: "Vanta",
  department: "Development",
  rank: "A",
  ladder: "A4",
  merit: 240,
}
export const demo: Dashboard = {
  me,
  online: 18,
  voice: 4,
  weeklyMerit: 15,

  roster: [
    {
      id: "ZN-0043",
      rank: "A",
      avatarUrl: Kairo,
      name: "Kairo",
      status: "In voice · Training",
      division: "Vanta",
      department: "Coaching",
      merit: 410,
      ladder: "A1",
    },
    {
      id: "ZN-0044",
      rank: "A",
      avatarUrl: PixelParry,
      name: "PixelParry",
      status: "In Dueling Grounds",
      division: "Halcyon",
      department: "Events",
      merit: 220,
      ladder: "A2",
    },
    {
      id: "ZN-0045",
      rank: "A",
      avatarUrl: NovaStrike,
      name: "NovaStrike",
      status: "Online",
      division: "Rift",
      department: "Coaching",
      merit: 325,
      ladder: "A3",
    },
    me,
    {
      id: "ZN-0046",
      rank: "A",
      avatarUrl: Hexa,
      name: "Hexa",
      status: "Idle",
      division: "Vanta",
      department: "Development",
      merit: 95,
      ladder: "A5",
    },
    {
      id: "ZN-0047",
      rank: "A",
      avatarUrl: Mirai,
      name: "Mirai",
      status: "Do not disturb",
      division: "Noctis",
      department: "Events",
      merit: 180,
      ladder: "A6",
    },
    {
      id: "ZN-0048",
      rank: "B",
      name: "Vanta",
      status: "In game",
      division: "Halcyon",
      department: "Community",
      merit: 105,
      ladder: "B1",
    },
    {
      id: "ZN-0049",
      rank: "B",
      avatarUrl: Ryu9,
      name: "Ryu9",
      status: "Offline",
      division: "Rift",
      department: "Community",
      merit: 80,
      ladder: "B2",
    },
    {
      id: "ZN-0050",
      name: "Soren",
      status: "Idle",
      division: "Noctis",
      department: "Coaching",
      rank: "B",
      ladder: "B3",
      merit: 65,
    },
    {
      id: "ZN-0051",
      name: "Vale",
      status: "Offline",
      division: "Rift",
      department: "Community",
      rank: "B",
      ladder: "B4",
      merit: 50,
    },
  ],
  news: [
    {
      id: "brackets",
      eventId: 1,
      title: "Weekly Trial brackets",
      category: "Competitive",
      time: "2h ago",
      text: "The bracket goes up on Friday. Check your seed and let a captain know about any scheduling conflicts before Saturday’s trial.",
    },
    {
      id: "season",
      eventId: 3,
      title: "Season review with staff",
      category: "Community",
      time: "1d ago",
      text: "Bring one match you’d like to revisit to the Sunday review. Division leads will go through the key rounds and take questions.",
    },
    {
      id: "training",
      title: "Training session update",
      category: "Training",
      time: "2d ago",
      text: "Training starts with short warmups in pairs. Join the Training voice room with a practice partner or find one at check-in.",
    },
  ],
  events: [
    trial,
    {
      id: 2,
      name: "Community night",
      weekday: 5,
      hour: 20,
      description:
        "Open lobbies for all divisions. Join the community room to pick a game and find a team.",
    },
    {
      id: 3,
      name: "Weekly review & MVP",
      weekday: 0,
      hour: 17,
      description: "Review the week’s matches with the captains and find out who earned the MVP award.",
    },
  ],
  activity: [
    { id: "activity-Kairo", memberId: "ZN-0043", action: "joined Training", time: "5m ago" },
    { id: "activity-NovaStrike", memberId: "ZN-0045", action: "earned 15 merit", time: "24m ago" },
    { id: "activity-Mirai", memberId: "ZN-0047", action: "completed a quest", time: "1h ago" },
    { id: "activity-PixelParry", memberId: "ZN-0044", action: "reached A2", time: "3h ago" },
    { id: "activity-Hexa", memberId: "ZN-0046", action: "joined Vanta", time: "1d ago" },
    { id: "training-credit", memberId: me.id, action: "earned 10 merit for training", time: "2d ago" },
    { id: "peer-credit", memberId: me.id, action: "earned 5 merit for peer coaching", time: "3d ago" },
  ],
  quests: [
    {
      name: "Help another member",
      period: "Weekly",
      done: 1,
      goal: 2,
      description: "Coach two teammates through a practice round.",
    },
    {
      name: "Join a community event",
      period: "Weekly",
      done: 0,
      goal: 1,
      description: "Attend a community night or a weekly review.",
    },
    {
      name: "Issue official challenges",
      period: "Monthly",
      done: 1,
      goal: 2,
      description: "Have two ladder challenges approved by leadership.",
    },
    {
      name: "Attend a training session",
      period: "Weekly",
      done: 1,
      goal: 1,
      description: "Join a scheduled training session with your division.",
    },
  ],
  divisionScores: [
    ["Vanta", 1240],
    ["Halcyon", 1105],
    ["Rift", 980],
    ["Noctis", 760],
  ],
  timeline: [
    "Reached A4",
    "Promoted to rank A",
    "Joined Division Vanta",
    "Entered the Weekly Trial",
    "Joined as Recruit",
  ],
  ledger: [
    ["Training attendance", 10],
    ["Peer coaching", 5],
    ["Previous balance", 225],
  ],

  challenges: [{ id: "chl-1", opponentId: "ZN-0044", status: "open" }],
  tournaments: [
    {
      id: "week",
      name: "Weekly Trial",
      eventId: 1,
      rounds: [
        {
          name: "semifinals",
          matches: [
            { id: "a", players: ["ZN-0043", "ZN-0044"] },
            { id: "b", players: ["ZN-0045", me.id] },
          ],
        },
        { name: "final", matches: [{ id: "c", players: [null, null] }] },
      ],
    },
    {
      id: "duos",
      name: "Vanta cup",
      rounds: [{ name: "final", matches: [{ id: "d", players: ["ZN-0047", null] }] }],
    },
  ],
  wars: [
    { id: "war-1", opponent: "Eclipse", date: "2027-09-12", completed: false },
    { id: "war-2", opponent: "Aster", date: "2026-11-21", completed: true, result: "win · 3–1" },
  ],
  community: {
    departments: [
      {
        name: "Coaching",
        description: "runs practice rounds and pairs up teammates.",
        docs: [
          {
            id: "practice",
            title: "practice guide",
            summary: "start with a warmup in pairs. swap roles after each round.",
          },
        ],
      },
      {
        name: "Development",
        description: "maintains the website and clan tools.",
        docs: [
          { id: "bugs", title: "report a bug", summary: "include the page, the steps and a screenshot." },
        ],
      },
      {
        name: "Community",
        description: "welcomes new members and moderates chat.",
        docs: [
          { id: "intro", title: "new member guide", summary: "introduce yourself and pick a division." },
        ],
      },
      {
        name: "Events",
        description: "organizes trials, reviews and community nights.",
        docs: [
          {
            id: "trial",
            title: "trial check-in",
            summary: "check your seed and join the Training voice room.",
          },
        ],
      },
    ],
    legacy: [
      {
        suggestionsUrl: undefined,
        originalPostUrl: undefined,
        id: "season-award",
        tab: "hall of fame",
        title: "season award",
        memberId: "ZN-0043",
      },
      { id: "improved", tab: "hall of fame", title: "most improved", memberId: me.id },
      { id: "cup", tab: "championships", title: "Vanta cup champion", memberId: "ZN-0044" },
      { id: "first", tab: "history", title: "first weekly trial", memberId: "ZN-0045" },
    ],
    memes: [
      { id: "warmup", authorId: "ZN-0043", caption: "one more warmup.", mediaUrl: warmup },
      { id: "queue", authorId: "ZN-0045", caption: "still waiting.", mediaUrl: queue },
    ],
  },
}
