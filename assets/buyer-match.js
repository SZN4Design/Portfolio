/* Same illustrative ranker as the full CRVNCHMODE quiz. */
(() => {
const inventory = [
    {
        name: '2018 Honda Fit',
        price: 15700,
        condition: 'older-used',
        drive: 'city',
        fuel: 'gas',
        room: 2,
        snow: false,
        tech: 'simple',
        reliability: 84,
        resale: 79,
        flag: 'Check highway noise on a test drive.'
    },
    {
        name: '2017 Toyota Prius',
        price: 18200,
        condition: 'older-used',
        drive: 'mixed',
        fuel: 'hybrid',
        room: 2,
        snow: false,
        tech: 'balanced',
        reliability: 83,
        resale: 80,
        flag: 'Ask for a hybrid battery health report.'
    },
    {
        name: '2018 Subaru Forester',
        price: 19500,
        condition: 'older-used',
        drive: 'highway',
        fuel: 'gas',
        room: 3,
        snow: true,
        tech: 'simple',
        reliability: 78,
        resale: 76,
        flag: 'Allow for fuel use on short trips.'
    },
    {
        name: '2024 Honda Civic',
        price: 24800,
        condition: 'used',
        drive: 'city',
        fuel: 'gas',
        room: 1,
        snow: false,
        tech: 'balanced',
        reliability: 92,
        resale: 88,
        flag: 'Try your usual luggage in the smaller trunk.'
    },
    {
        name: '2024 Mazda CX-5',
        price: 28500,
        condition: 'used',
        drive: 'mixed',
        fuel: 'gas',
        room: 3,
        snow: true,
        tech: 'balanced',
        reliability: 88,
        resale: 85,
        flag: 'Check fuel costs for stop-and-go driving.'
    },
    {
        name: '2023 Toyota Corolla Hybrid',
        price: 25700,
        condition: 'used',
        drive: 'city',
        fuel: 'hybrid',
        room: 1,
        snow: false,
        tech: 'balanced',
        reliability: 90,
        resale: 86,
        flag: 'Try the rear seats with your usual passengers.'
    },
    {
        name: '2024 Toyota Camry Hybrid',
        price: 29700,
        condition: 'used',
        drive: 'highway',
        fuel: 'hybrid',
        room: 2,
        snow: false,
        tech: 'balanced',
        reliability: 95,
        resale: 90,
        flag: 'Check whether a sedan suits your cargo needs.'
    },
    {
        name: '2026 Nissan Leaf',
        price: 38200,
        condition: 'new',
        drive: 'city',
        fuel: 'ev',
        room: 2,
        snow: false,
        tech: 'high-tech',
        reliability: 80,
        resale: 74,
        flag: 'Confirm charging access and winter range.'
    },
    {
        name: '2026 Toyota RAV4 Hybrid',
        price: 39800,
        condition: 'new',
        drive: 'mixed',
        fuel: 'hybrid',
        room: 3,
        snow: true,
        tech: 'high-tech',
        reliability: 91,
        resale: 93,
        flag: 'Check how much the higher purchase price offsets fuel savings.'
    },
    {
        name: '2026 Mitsubishi Outlander PHEV',
        price: 47800,
        condition: 'new',
        drive: 'highway',
        fuel: 'phev',
        room: 3,
        snow: true,
        tech: 'high-tech',
        reliability: 82,
        resale: 78,
        flag: 'Check charging access and third-row space.'
    }
];
function calculateResults(answers) {
    const selected = new Map(answers.map((a)=>[
            a.questionId,
            a.value
        ]));
    const match = (key, value)=>{
        const input = selected.get(key);
        return Array.isArray(input) ? input.includes(value) : input === value;
    };
    const limit = match('budget', 'under-20k') ? 19999 : match('budget', '20k-30k') ? 30000 : match('budget', '30k-40k') ? 40000 : Infinity;
    const family = [
        'kids',
        'teens',
        'pets',
        'elderly'
    ].some((person)=>match('passengers', person));
    const tight = match('parking', 'street') || match('parking', 'condo');
    const longTerm = match('ownership-length', '6-10') || match('ownership-length', '10-plus');
    const shortTerm = match('ownership-length', '1-2');
    const winter = match('winter', 'critical') ? 68 : match('winter', 'important') ? 14 : match('winter', 'nice-to-have') ? 5 : 0;
    const clamp = (n)=>Math.max(0, Math.min(100, Math.round(n)));
    return inventory.filter((car)=>car.price <= limit).map((car)=>{
        const wanted = (key, value)=>!selected.has(key) || match(key, 'open') || match(key, value);
        const conditionOK = wanted('condition', car.condition);
        const fuelOK = wanted('fuel', car.fuel);
        const sizeOK = family ? car.room === 3 : car.room <= 2;
        const roadOK = match('driving', car.drive);
        const runningCost = car.fuel === 'gas' ? car.room === 3 ? 10 : 5 : 0;
        const needsCharge = car.fuel === 'ev' || car.fuel === 'phev';
        const risks = [
            car.flag
        ];
        if (!roadOK) risks.push('A different driving pattern suits this sample best.');
        if (!conditionOK) risks.push('The age differs from your preference.');
        if (!fuelOK) risks.push('Different powertrain than requested.');
        if (winter >= 14 && !car.snow) risks.push('Review winter traction for your routes.');
        if (family && !sizeOK) risks.push('Check passenger and cargo space.');
        if (tight && needsCharge) risks.push('Verify a charging spot before choosing this option.');
        const pillars = [
            {
                name: 'Financial reality',
                score: clamp(98 - runningCost - (conditionOK ? 0 : 23) - (car.price > limit * 0.95 ? 9 : 0)),
                description: '$' + car.price.toLocaleString('en-CA') + ' sample total. Includes a fuel allowance in the score.'
            },
            {
                name: 'Reliability',
                score: clamp(car.reliability - (95 - car.reliability) * ((match('risk', 'low') ? 0.8 : match('risk', 'medium') ? 0.3 : 0) + (longTerm ? 0.6 : 0))),
                description: 'A longer ownership period or lower risk tolerance increases the penalty for uncertainty.'
            },
            {
                name: 'Lifestyle fit',
                score: clamp(94 - (sizeOK ? 0 : family ? car.room === 1 ? 53 : 38 : 8) - (tight && car.room === 3 ? 10 : 0) - (wanted('tech', car.tech) ? 0 : 12)),
                description: [
                    car.room === 3 ? 'Roomier SUV' : 'Smaller footprint',
                    car.tech + ' controls',
                    car.condition.replace('-', ' ')
                ].join(' · ')
            },
            {
                name: 'Usage fit',
                score: clamp((roadOK ? 98 : 78) - (fuelOK ? 0 : 45) - (car.snow ? 0 : winter) - (needsCharge && tight ? 12 : 0)),
                description: car.drive + ' driving · ' + car.fuel.toUpperCase() + (car.snow ? ' · winter-oriented setup' : '')
            },
            {
                name: 'Resale strength',
                score: clamp(car.resale - (shortTerm ? (95 - car.resale) * 0.6 : 0)),
                description: 'An early trade makes lower estimated resale value more important.'
            }
        ];
        const crunchScore = Math.round(pillars.reduce((sum, p)=>sum + p.score, 0) / pillars.length);
        return {
            name: car.name,
            price: car.price,
            crunchScore,
            pillars,
            redFlags: risks,
            whyItFits: (roadOK ? 'Suited to your ' + car.drive + ' trips.' : 'Best suited to ' + car.drive + ' trips.') + (family && sizeOK ? ' Extra room for passengers or gear.' : tight && car.room === 1 ? ' Smaller footprint for tighter parking.' : '') + (winter && car.snow ? ' The sample configuration also prioritizes winter driving.' : ''),
            fit: crunchScore >= 85 ? 'Strong fit' : crunchScore >= 75 ? 'Possible fit' : 'Review trade-offs'
        };
    }).sort((a, b)=>b.crunchScore - a.crunchScore || a.price - b.price).slice(0, 3);
}

  window.sznBuyerMatch = calculateResults;
})();
