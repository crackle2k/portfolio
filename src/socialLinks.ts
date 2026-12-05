import {
  faDiscord,
  faGithub,
  faInstagram,
  faLinkedin,
  faPlaystation,
  faSteam,
  faTiktok,
  faTwitch,
  faXbox,
  faXTwitter,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons'

type SocialLink = {
  name: string
  mark: typeof faGithub.icon
  href?: string
}

// Add a profile URL as href to turn a platform into a link.
export const socialLinks: SocialLink[] = [
  { name: 'GitHub', mark: faGithub.icon, href: 'https://github.com/crackle2k' },
  { name: 'Twitch', mark: faTwitch.icon },
  { name: 'LinkedIn', mark: faLinkedin.icon },
  { name: 'PlayStation', mark: faPlaystation.icon },
  { name: 'Steam', mark: faSteam.icon },
  { name: 'Xbox', mark: faXbox.icon },
  { name: 'Discord', mark: faDiscord.icon },
  { name: 'YouTube', mark: faYoutube.icon },
  { name: 'Instagram', mark: faInstagram.icon },
  { name: 'TikTok', mark: faTiktok.icon },
  { name: 'X', mark: faXTwitter.icon },
]
