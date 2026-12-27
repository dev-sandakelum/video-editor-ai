import { narrate } from '../studio/api.mjs'
import fs from 'node:fs'
const lines = [
  'Tap a heart to save a trip. Now share the page with a friend. What makes those two actions work?',
  "Let's build a travel app called Roam. We'll use React for the interface, and Next J S to organize the application around it.",
  'Look closely at this screen. A header, a destination photo, and a save button each have a job. In React, we call them components.',
  'A component can be a JavaScript function. It returns a description of what should appear on screen, using a syntax called J S X.',
  "Here's our first trip card. Instead of writing a new component for every city, we pass in a different name and photo.",
  'Those inputs are called props. Watch the same card turn into three destinations. The structure stays exactly the same.',
  "Now tap the heart. The button needs to remember whether this trip is saved. That's where local state comes in.",
  'We start with false. A click flips the value to true. React renders again and updates the heart on the page.',
  'What if the header also shows a saved count? Two separate copies of the same information could easily fall out of sync.',
  'Move the saved trips into a shared parent. Pass the count to the header and a click handler to each card.',
  "There's a catch. Refresh the page and local state disappears. To keep favorites across devices, we'll store them in a database.",
  "Now let's give each trip a shareable address. This is where the App Router in Next J S helps us.",
  'Inside the app folder, create a trips folder. Put a folder named slug in square brackets inside it, then add a page file.',
  'That one page handles many addresses. For a link ending in Naples, the slug tells us which destination to look up.',
  'Where should that lookup happen? A Server Component can read trip details from a database and render the result on the server.',
  'The heart still needs to respond to clicks. Put the interactive button in its own file and mark it with use client.',
  'Now the page can send the button a trip identifier. The database credentials stay on the server, away from the browser.',
  'What happens on a slow connection? Wrap the reviews in a Suspense boundary. Show a placeholder while the reviews are loading.',
  'The traveler can read the itinerary immediately. When the reviews arrive, they replace the placeholder without restarting the whole page.',
  'So start with a React card. Give it state, then build a route around it with Next J S. Try it with your favorite city.',
]
let result = []
async function work(i) {
  for (; i < lines.length; i += 3) {
    let last
    for (const rate of ['+5%', '+13%', '+22%', '+31%']) {
      try {
        const a = await narrate({
          engine: 'edge',
          text: lines[i],
          rate,
          slot: 8.61,
          start: i * 9 + 0.18,
          style: { y: 1575, size: 55, weight: 700 },
        })
        console.log(i, rate, a[0].duration)
        result[i] = a
        break
      } catch (e) {
        last = e
        console.log(i, e.message.slice(0, 100))
      }
    }
    if (!result[i]) throw last
  }
}
await Promise.all([0, 1, 2].map(work))
fs.writeFileSync('projects/react-lines.json', JSON.stringify(result, null, 2))
