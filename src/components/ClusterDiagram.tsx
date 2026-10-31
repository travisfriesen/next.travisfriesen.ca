const controlPlane = [70, 220, 370];
const workers = [4, 119, 234, 349, 464];

export const ClusterDiagram = () => (
    <svg viewBox="0 0 560 190" role="img" aria-label="Three control-plane nodes above five worker nodes">
        <path className="fl" d="M280 48 V92 M50 92 H510 M50 92 V120 M165 92 V120 M280 92 V120 M395 92 V120 M510 92 V120"/>
        {controlPlane.map((x, i) => (
            <g key={x}>
                <rect className="fr ac" x={x} y={8} width={120} height={40}/>
                <text className="ft dk" x={x + 60} y={33} textAnchor="middle">control plane {i + 1}</text>
            </g>
        ))}
        {workers.map((x, i) => (
            <g key={x}>
                <rect className="fr wk" x={x} y={120} width={92} height={40}/>
                <text className="ft lt" x={x + 46} y={145} textAnchor="middle">worker {i + 1}</text>
            </g>
        ))}
    </svg>
);
