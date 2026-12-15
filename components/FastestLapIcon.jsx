// Fastest-lap stopwatch icon, rendered from the SVG moved out of assets/fastest-lap.svg.
import { SvgXml } from "react-native-svg";

const FASTEST_LAP_XML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-label="Fastest lap">
    <title>Fastest Lap</title>
    <circle cx="128" cy="128" r="124" fill="#B138DD"/>
    <g fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round">
        <circle cx="128" cy="142" r="62"/>
        <line x1="104" y1="54" x2="152" y2="54"/>
        <line x1="185" y1="85" x2="196" y2="74"/>
        <line x1="128" y1="142" x2="156" y2="114"/>
    </g>
</svg>`;

export default function FastestLapIcon({ size = 16 }) {
    return (
        <SvgXml
            xml={FASTEST_LAP_XML}
            width={size}
            height={size}
            accessibilityLabel="Fastest lap"
        />
    );
}
