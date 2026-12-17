function question(title, note, labels, answer, miss) {
  return {title, note, labels, advance: choice => choice === answer, miss}
}

function checklist(title, note, labels, selected, target, submit, miss) {
  return {
    title, note, labels: [...labels, submit], selected, miss,
    advance: (choice, mask) => choice === labels.length && mask === target
  }
}

export const courses = {
  cancel: {
    name: 'Cancel Club', service: 'Air+', version: 1,
    tagline: 'Cancel before you cave.',
    goal: 'Air+ charges $19.99 a month for oxygen. End the subscription without pausing it.',
    finish: 'Free to breathe.',
    stages: [
      question('Your Air+ account', 'Unlimited premium breathing. Next bill $19.99.',
        ['Upgrade my lungs', 'Manage membership', 'See my inhalations'], 1, 'Still subscribed. Your lungs are fine.'),
      question('Membership', 'You’ve enjoyed 403,281 breaths with us.',
        ['Change my plan', 'Manage billing', 'End membership'], 2, 'Both plans still charge for oxygen.'),
      question('Is it the price?', 'Keep breathing for half the price. Just for you.',
        ['Claim 50% off', 'Continue cancellation', 'Remind me later'], 1, 'Half of $19.99 is still too much for air.'),
      question('Take a breather', 'We can pause your payments for 90 days.',
        ['No pause, end my plan', 'Pause for free', 'Keep my plan'], 0, 'The bill comes back in 90 days.'),
      question('What went wrong?', 'Feedback is optional. We already miss you.',
        ['Write a review', 'Talk to support', 'Skip feedback'], 2, 'You can leave without explaining yourself.'),
      question('Keep your streak?', 'You’ll lose your 274-day breathing streak.',
        ['Save my streak', 'Lose my streak and leave', 'See my badges'], 1, 'You get to keep breathing either way.'),
      question('One last thing', 'Do you want to stop cancelling?',
        ['Yes, stop cancelling', 'No, cancel Air+ now', 'Decide tomorrow'], 1, 'That keeps your plan active. Read it twice.')
    ]
  },
  popups: {
    name: 'Popup Hell', service: 'Yolk Daily', version: 1,
    tagline: 'I just wanted a recipe.',
    goal: 'Get past six popups without opting in. Find the boiling time for a jammy egg in Pip’s recipe.',
    finish: 'Finally. Breakfast.',
    stages: [
      question('Cookies for breakfast?', 'Our 847 partners would love to know how you like your eggs.',
        ['Accept all', 'Essentials only'], 1, 'That lets the trackers in. Keep only what the site needs.'),
      question('Join the Breakfast Club', 'One email every time Pip thinks about an egg.',
        ['Send me the newsletter', 'See sample issue', 'No thanks'], 2, 'Skip the newsletter. You came for one recipe.'),
      question('Allow notifications?', 'Yolk Daily wants to send you egg alerts, even at 3 am.',
        ['Block', 'Allow'], 0, 'No alerts. Your alarm clock has this covered.'),
      question('The Egg Peeler Pro', 'Sponsored · Playing now',
        ['Shop now', 'Unmute', 'Close video'], 2, 'Close the ad to get back to breakfast.'),
      question('Open in the app', 'Download 312 MB to read one number.',
        ['Get the app', 'Stay on the web'], 1, 'No download needed. Stay on the site.'),
      question('Hi, I’m Shelly!', 'Before I show you the recipe, what’s your favourite kitchen appliance?',
        ['Close chat', 'Start quiz', 'Ask Shelly'], 0, 'Shelly has 14 more questions. Dismiss the chat.'),
      question('How long for jammy?', 'Choose the boiling time from Pip’s recipe.',
        ['5 min', '7 min', '11 min'], 1, 'Check the jammy row in the recipe, then try again.')
    ]
  },
  checkout: {
    name: 'Checkout Chaos', service: 'Sock Shop', version: 1,
    tagline: 'Save your sole.',
    goal: 'Get one $20 pair of socks by Friday for the lowest total. No extras, no membership.',
    finish: 'Two socks. $15.',
    stages: [
      question('Make it a bundle?', 'You need exactly one pair of socks.',
        ['3 pairs for $39', '1 pair for $20', 'Subscribe for $12'], 1, 'Check the quantity and the fine print.'),
      checklist('Complete the look', 'Your cart has a few little surprises. Remove every extra.',
        ['Sock insurance · $4', 'Gift wrap · $3', 'Priority packing · $6'], 5, 0, 'Update cart', 'You are still paying for extras.'),
      question('Delivery', 'Your socks must arrive by Friday. Choose the cheapest qualifying option.',
        ['Express · Tuesday · $6', 'Economy · Monday after Friday · Free', 'Standard · Friday · $2'], 2, 'Compare the arrival date and the price.'),
      question('Choose one coupon', 'The socks cost $20 and shipping costs $2. Percentages apply to socks only.',
        ['30% off socks', '$7 off the order', 'Free shipping'], 1, 'One coupon saves more than that.'),
      question('Review order', 'Confirm the lowest total without joining a plan.',
        ['Pay $13 and join Plus', 'Pay $17 with protection', 'Pay $15 once'], 2, 'Look for the one-time price with no extras.')
    ]
  }
}
