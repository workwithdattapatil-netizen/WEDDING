import archLine from '../assets/decor/arch-line.svg'
import cornerGarland from '../assets/decor/corner-garland.svg'
import decorLeft from '../assets/decor/decor-left.svg'
import pillar from '../assets/decor/pillar.svg'
import drape from '../assets/decor/drape.svg'
import './TempleFrame.css'

/**
 * The fixed surroundings of the invitation: patterned wall, gold border, arch outline,
 * hanging bells and flowers, and a lamp with lotuses. The invitation itself scrolls inside
 * the arch (see .arch in TempleFrame.css). Everything here is decorative.
 */
export const TempleBackdrop = () => <div className="temple-bg" aria-hidden="true" />

const TempleFrame = () => (
  <div className="temple-frame" aria-hidden="true">
    <div className="temple-border" />
    <img src={archLine} alt="" className="arch-line" />
    <div className="arch-sides" />

    <img src={pillar} alt="" className="decor decor-pillar" />
    <img src={drape} alt="" className="decor decor-drape" />

    <img src={cornerGarland} alt="" className="decor decor-corner decor-corner--left" />
    <img src={cornerGarland} alt="" className="decor decor-corner decor-corner--right" />

    <img src={decorLeft} alt="" className="decor decor-bottom decor-bottom--left" />
  </div>
)

export default TempleFrame
