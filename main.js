const svg = d3.select("#chart");
const chartWrap = d3.select("#wrap");
const tooltip = d3.select("#tooltip");
const statusMessage = d3.select("#Smessage");
const sceneLabel = d3.select("#scene-label");
const sceneTitle = d3.select("#scene-title");
const sceneDescription = d3.select("#scene-description");
const progress = d3.select("#progress");
const previousButton = d3.select("#previous");
const nextButton = d3.select("#next");
const metricControls = d3.select("#metric-controls");
const eventLegend = d3.select("#event-legend");
const interactionText = d3.select("#interaction-text");
const exploreControls = d3.select("#explore-controls");
const regionSelect = d3.select("#region-select");
const countrySelect = d3.select("#country-select");
const width = 960;
const height = 540;
const margin = {
    top: 45,
    right: 55,
    bottom: 65,
    left: 90
};
const innerWidth = width - margin.left - margin.right;
const innerHeight = height - margin.top - margin.bottom;
svg.attr("viewBox", `0 0 ${width} ${height}`);
const plot = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);
const xS = d3
    .scaleLinear()
    .domain([2000, 2019])
    .range([0, innerWidth]);
const yS = d3
    .scaleLinear()
    .range([innerHeight, 0]);
const formatNumber = d3.format(",.0f");
const formatBillions = value => `${(value / 1_000_000_000).toFixed(2)}B`;
const formatMillions = value => `${(value / 1_000_000).toFixed(2)}M`;
const formatChange = value => {
    const normalizedValue = Math.abs(value) < 0.05 ? 0 : value;
    return `${normalizedValue > 0 ? "+" : ""}${normalizedValue.toFixed(1)}%`;
};
const state = {
    scene: 1,
    metric: "passengers",
    region: "All",
    country: "CHN"
};
let worldData = [];
let countryData = [];
d3.csv("./data/air.csv", row => ({
    countryName: row.country_name,
    countryCode: row.country_code,
    region: row.region,
    incomeGroup: row.income_group,
    year: Number(row.year),
    passengers: row.passengers === "" ? null : Number(row.passengers),
    departures: row.departures === "" ? null : Number(row.departures)
}))
    .then(data => {
        worldData = data
            .filter(row =>
                row.countryCode === "WLD" &&
                row.year >= 2000 &&
                row.year <= 2023 
            )
            .sort((a, b) => a.year - b.year);
        countryData = data
            .filter(row =>
                row.countryCode !== "WLD" &&
                row.year >= 2019 &&
                row.year <= 2023
            )
            .sort((a, b) => a.year - b.year);
        initializeExploreControls();    
        renderScene();
    });
previousButton.on("click", () => {
    if (state.scene > 1) {
        state.scene -= 1;
        renderScene();
    }
});
nextButton.on("click", () => {
    if (state.scene < 3) {
        state.scene += 1;
        renderScene();
    }
});
d3.selectAll(".metric-button").on(
    "click",
    function () {
        state.metric = this.dataset.metric;
        d3.selectAll(".metric-button")
            .classed("active", false);
        d3.select(this)
            .classed("active", true);
        if (state.scene >= 2) { renderScene();}
        if (state.scene === 3) {updateCountryOptions();}
    }
);
function renderScene() {
    plot.selectAll("*").interrupt();
    plot.selectAll("*").remove();
    tooltip
        .style("display", "none")
        .attr("aria-hidden", "true");
    statusMessage.style("display", "none");
    if (state.scene === 1) {
        sceneLabel.text("SCENE 1 OF 3");
        sceneTitle.text(
            "Decades of Rapid Expansion"
        );
        sceneDescription.text(
            "Before the COVID-19 pandemic, global aviation had nearly two decades of passenger growth."
        );
        progress.text("1 / 3");
        previousButton.property("disabled", true);
        nextButton.text(
            "Next: Compare the Shocks"
        );
        metricControls.property("hidden", true);
        eventLegend.property("hidden", true);
        exploreControls.property("hidden", true);
        nextButton.property("disabled", false);
        interactionText.text(
            "Hover over any data point to see its exact passenger total."
        );
        renderScene1();
    }

    if (state.scene === 2) {
        sceneLabel.text("SCENE 2 OF 3");
        sceneTitle.text(
            "A Pause, Then an Historic Collapse"
        );
        sceneDescription.text(
            "The 2008 financial crisis briefly interrupted growth, but the 2020 pandemic produced an unprecedented collapse."
        );
        progress.text("2 / 3");
        previousButton.property("disabled", false);
        nextButton.text(
            "Next: Explore Recovery"
        );
        metricControls.property("hidden", false);
        exploreControls.property("hidden", true);
        nextButton.property("disabled", false);
        d3.selectAll(".metric-button")
            .classed("active", function () {
                return (
                    this.dataset.metric === state.metric
                );
            });
        eventLegend.property("hidden", false);
        interactionText.text(
            "Click an indicator button to change the measure. Hover over any data point to see its exact value."
        );
        renderScene2();
    }
    if (state.scene === 3) {
    sceneLabel.text("SCENE 3 OF 3");
    sceneTitle.text(
        "An Uneven Recovery Across Countries"
    );
    sceneDescription.text(
        "Global totals approached pre-pandemic levels by 2023, but recovery differed sharply across countries."
    );
    progress.text("3 / 3");
    previousButton.property("disabled", false);
    nextButton
        .property("disabled", true)
        .text("End of Story");
    metricControls.property("hidden", false);
    exploreControls.property("hidden", false);
    eventLegend.property("hidden", true);
    interactionText.text(
        "Click an indicator, region, or country control to update the chart. Hover over a point to see its exact value and recovery index."
    );
    d3.selectAll(".metric-button")
        .classed("active", function () {
            return this.dataset.metric === state.metric;
        });
    renderScene3();
}
}
function renderScene1() {
    const sceneData = worldData
        .filter(row =>
            row.year >= 2000 &&
            row.year <= 2019 &&
            row.passengers !== null
        )
        .sort((a, b) => a.year - b.year);
    drawAxes(sceneData,"passengers", 2019);
    drawSeries( sceneData, "passengers");
    const first = sceneData[0];
    const last = sceneData[sceneData.length - 1];
    const growthRate =((last.passengers / first.passengers) - 1) * 100;
    addCallout({
        point: last,
        metric: "passengers",
        labelYear: 2008,
        labelValue:
            last.passengers * 1.09,
        title:
            `Passenger volume grew ${growthRate.toFixed(0)}%`,
        detail: "from 2000 to 2019.",
        color: "#d95f0e"
    });
}
function renderScene2() {
    const metric = state.metric;
    const sceneData = worldData.filter(row =>row[metric] !== null).sort((a, b)=> a.year - b.year);
    drawAxes( sceneData, metric,2023);
    drawSeries(sceneData,metric);
    const point2007 = sceneData.find(row => row.year === 2007);
    const point2008 = sceneData.find(row => row.year === 2008);
    const point2019 = sceneData.find(row => row.year === 2019);
    const point2020 = sceneData.find( row => row.year === 2020);
    const point2023 =sceneData.find(row => row.year === 2023);
    const change2008 =((point2008[metric] /point2007[metric]) - 1) * 100;
    const change2020 =((point2020[metric] /point2019[metric]) - 1) * 100;
    const recovery2023 =(point2023[metric] /point2019[metric]) * 100;
    const maximumValue = d3.max(sceneData, row => row[metric]);
    const shockLine = d3.line().x(row => xS(row.year)).y(row => yS(row[metric]));
    plot
        .append("path")
        .datum([point2019, point2020])
        .attr("class", "shock-line")
        .attr("d", shockLine);
    addCallout({
        point: point2008,
        metric,
        labelYear: 2002.5,
        labelValue: metric === "departures" ? maximumValue * 0.84 : maximumValue * 0.72,
        title: "2008: growth nearly paused",
        detail:`2007-2008 change: ${formatChange(change2008)}`,
        color: "var(--pause)"
    });
    addCallout({
        point: point2020,
        metric,
        labelYear: 2013,
        labelValue:maximumValue * 0.55,
        title:`2020 collapse: ${formatChange(change2020)}`,
        detail:"The largest annual shock in this period.",
        color: "var(--shock)"
    });
    addCallout({
        point: point2023,
        metric,
        labelYear: 2016,
        labelValue: maximumValue * 1.10,
        title: `2023 reached ${recovery2023.toFixed(1)}% of 2019`,
        detail:"Global recovery approached the pre-pandemic level.",
        color: "var(--recovery)"
    });
}
function drawAxes(data,metric, endYear){
    xS.domain([2000, endYear]);
    yS.domain([0,d3.max(data, row => row[metric]) * 1.12]);
    const yT =
        endYear === 2019
            ? [
                2000,
                2004,
                2008,
                2012,
                2016,
                2019
            ]
            : [
                2000,
                2004,
                2008,
                2012,
                2016,
                2020,
                2023
            ];
    const yF =metric === "passengers" ? formatBillions : formatMillions;
    plot
        .append("g")
        .attr("class", "grid")
        .call(
            d3
                .axisLeft(yS)
                .ticks(6)
                .tickSize(-innerWidth)
                .tickFormat(() => "")
        );
    plot
        .append("g")
        .attr("class", "axis")
        .attr( "transform", `translate(0,${innerHeight})`)
        .call(
            d3
                .axisBottom(xS)
                .tickValues(yT)
                .tickFormat(d3.format("d"))
        );
    plot
        .append("g")
        .attr("class", "axis")
        .call(
            d3
                .axisLeft(yS)
                .ticks(6)
                .tickFormat(yF)
        );
    plot
        .append("text")
        .attr("class", "axis-label")
        .attr("x", innerWidth / 2)
        .attr( "y",innerHeight + 52)
        .attr( "text-anchor","middle")
        .text("Year");
    plot
        .append("text")
        .attr("class", "axis-label")
        .attr("transform", "rotate(-90)")
        .attr("x", -innerHeight / 2)
        .attr("y", -68)
        .attr( "text-anchor", "middle")
        .text( metric === "passengers"? "Passengers carried" : "Registered carrier departures");
}
function drawSeries(data,metric){
    const area = d3
        .area()
        .x(row => xS(row.year))
        .y0(innerHeight)
        .y1(row =>
            yS(row[metric])
        )
        .curve(d3.curveMonotoneX);
    plot
        .append("path")
        .datum(data)
        .attr("class","passenger-area")
        .attr("d", area);
    const line = d3
        .line()
        .x(row => xS(row.year))
        .y(row => yS(row[metric]))
        .curve(d3.curveMonotoneX);
    const linePath = plot
        .append("path")
        .datum(data)
        .attr( "class", "passenger-line")
        .attr("d", line);
    const totalLength =
        linePath
            .node()
            .getTotalLength();
    linePath
        .attr("stroke-dasharray",`${totalLength} ${totalLength}`)
        .attr("stroke-dashoffset", totalLength)
        .transition()
        .duration(900)
        .ease(d3.easeCubicOut)
        .attr("stroke-dashoffset",0);
    plot
        .selectAll(".data-point")
        .data(data)
        .join("circle")
        .attr("class","data-point")
        .attr( "cx", row => xS(row.year))
        .attr( "cy", row => yS(row[metric]))
        .attr("r", 4)
        .on(
            "mouseenter",
            function (event, row) {
                d3.select(this)
                    .attr("r", 7);
                const bounds = chartWrap.node().getBoundingClientRect();
                const metricLabel = metric === "passengers"? "passengers" : "departures";
                const compactValue =
                    metric === "passengers"
                        ? formatBillions(
                            row[metric]
                        )
                        : formatMillions(
                            row[metric]
                        );
                tooltip
                    .html(`
                        <strong>${row.year}</strong><br>
                        ${formatNumber(row[metric])} ${metricLabel}<br>
                        ${compactValue}
                    `)
                    .style("display","block")
                    .style("left",`${event.clientX - bounds.left + 14}px`)
                    .style( "top",`${event.clientY - bounds.top - 24}px`)
                    .attr("aria-hidden","false");
            }
        )
        .on(
            "mousemove",
            function (event) {
                const bounds =
                    chartWrap
                        .node()
                        .getBoundingClientRect();
                tooltip.style("left",`${event.clientX - bounds.left + 14}px`);
                tooltip.style("top",`${event.clientY - bounds.top - 24}px`);
            }
        )
        .on(
            "mouseleave",
            function () {
                d3.select(this)
                    .attr("r", 4);
                tooltip
                    .style("display","none")
                    .attr("aria-hidden", "true");
            }
        );
}
function addCallout({
    point,
    metric,
    labelYear,
    labelValue,
    title,
    detail,
    color
}){
    const textX =xS(labelYear);
    const textY = yS(labelValue);
    const pointX = xS(point.year);
    const pointY = yS(point[metric]);
    const annotation = plot
        .append("g")
        .attr("class", "annotation");
    annotation
        .append("circle")
        .attr("class", "annotation-point")
        .style("fill", color)
        .style("stroke", color)
        .attr("cx", pointX)
        .attr("cy", pointY)
        .attr("r", 7);
    annotation
        .append("text")
        .attr( "class", "annotation-title")
        .style("fill", color)
        .attr("x", textX)
        .attr("y", textY)
        .text(title);
    annotation
        .append("text")
        .attr( "class","annotation-detail")
        .attr("x", textX)
        .attr("y", textY + 22)
        .text(detail);
}
function initializeExploreControls() {
    const regions = Array.from(new Set(
                countryData
                    .map(row => row.region)
                    .filter(region => region !== "")
            )
        )
        .sort(d3.ascending);
    regionSelect
        .selectAll("option")
        .data(["All", ...regions])
        .join("option")
        .attr("value", region => region)
        .text(region => region === "All" ? "All regions" : region);
    regionSelect.property("value", state.region);
    regionSelect.on("change", event => {
        state.region = event.target.value;
        updateCountryOptions();
        if (state.scene === 3) {renderScene();}
    });
    countrySelect.on("change", event => {
        state.country = event.target.value;
        if (state.scene === 3) {renderScene();}
    });
    updateCountryOptions();
}
function updateCountryOptions() {
    const filteredRows = countryData.filter(row => state.region === "All" || row.region === state.region);
    const countries = d3
        .groups(filteredRows, row => row.countryCode)
        .filter(([, rows]) => {
            const baseline = rows.find( row => row.year === 2019 && row[state.metric] !== null );
            const laterValue = rows.find( row => row.year > 2019 && row[state.metric] !== null);
            return baseline && laterValue;
        })
        .map(([countryCode, rows]) => ({countryCode, countryName: rows[0].countryName}))
        .sort((a, b) => d3.ascending(a.countryName, b.countryName));
    const selectedStillExists = countries.some(country => country.countryCode === state.country);
    if (!selectedStillExists && countries.length > 0) {
        state.country = countries[0].countryCode;
    }
    countrySelect
        .selectAll("option")
        .data(countries, country => country.countryCode)
        .join("option")
        .attr("value",country => country.countryCode)
        .text(country => country.countryName);
    countrySelect.property("value",state.country);
}
function normalizeRecovery(data, metric) {
    const baseline = data.find(
        row =>
            row.year === 2019 &&
            row[metric] !== null
    );
    if (!baseline) { return [];}
    return data
        .filter(row =>
            row.year >= 2019 &&
            row.year <= 2023 &&
            row[metric] !== null
        )
        .map(row => ({...row, recoveryIndex:(row[metric] / baseline[metric]) * 100 }));
}
function renderScene3() {
    updateCountryOptions();
    const metric = state.metric;
    const selectedRows = countryData
        .filter(row =>row.countryCode === state.country && row[metric] !== null)
        .sort((a, b) => a.year - b.year);
    const selectedName = selectedRows.length > 0 ? selectedRows[0].countryName : state.country;
    const worldRows = worldData
        .filter(row =>
            row.year >= 2019 &&
            row.year <= 2023 &&
            row[metric] !== null
        )
        .sort((a, b) => a.year - b.year);
    const countrySeries =normalizeRecovery(selectedRows, metric);
    const worldSeries = normalizeRecovery(worldRows, metric);
    if (countrySeries.length === 0 || worldSeries.length === 0){
        statusMessage
            .style("display", "block")
            .text(
                "Recovery data are not available for this selection."
            );
        return;
    }
    const combinedData = [...countrySeries, ...worldSeries];
    xS
        .domain([2019, 2023])
        .range([0, innerWidth]);
    yS.domain([
        0,
        Math.max( 120,d3.max( combinedData,row => row.recoveryIndex) * 1.1)
    ]);
    plot
        .append("g")
        .attr("class", "grid")
        .call(
            d3
                .axisLeft(yS)
                .ticks(6)
                .tickSize(-innerWidth)
                .tickFormat(() => "")
        );
    plot
        .append("g")
        .attr("class", "axis")
        .attr("transform", `translate(0,${innerHeight})`)
        .call(
            d3
                .axisBottom(xS)
                .tickValues([
                    2019,
                    2020,
                    2021,
                    2022,
                    2023
                ])
                .tickFormat(d3.format("d"))
        );
    plot
        .append("g")
        .attr("class", "axis")
        .call(
            d3
                .axisLeft(yS)
                .ticks(6)
                .tickFormat(value => `${value}%`)
        );
    plot
        .append("text")
        .attr("class", "axis-label")
        .attr("x", innerWidth / 2)
        .attr("y", innerHeight + 52)
        .attr("text-anchor", "middle")
        .text("Year");
    plot
        .append("text")
        .attr("class", "axis-label")
        .attr("transform", "rotate(-90)")
        .attr("x", -innerHeight / 2)
        .attr("y", -68)
        .attr("text-anchor", "middle")
        .text("Recovery index (2019 = 100)");
    plot
        .append("line")
        .attr("class", "baseline-line")
        .attr("x1", 0)
        .attr("x2", innerWidth)
        .attr("y1", yS(100))
        .attr("y2", yS(100));
    plot
        .append("text")
        .attr("class", "baseline-label")
        .attr("x", 8)
        .attr("y", yS(100) - 8)
        .text("2019 baseline = 100");
    const recoveryLine = d3
        .line()
        .x(row => xS(row.year))
        .y(row => yS(row.recoveryIndex))
        .curve(d3.curveMonotoneX);
    plot
        .append("path")
        .datum(worldSeries)
        .attr( "class","recovery-line world-recovery-line")
        .attr("d", recoveryLine);
    plot
        .append("path")
        .datum(countrySeries)
        .attr("class","recovery-line country-recovery-line")
        .attr("d", recoveryLine);
    const pointData = [
        ...worldSeries.map(row => ({
            ...row,
            seriesName: "World",
            pointColor: "#7c8790"
        })),
        ...countrySeries.map(row => ({
            ...row,
            seriesName: selectedName,
            pointColor: "var(--recovery)"
        }))
    ];
    plot
        .selectAll(".recovery-point")
        .data(pointData)
        .join("circle")
        .attr("class", "recovery-point")
        .attr("cx", row => xS(row.year))
        .attr("cy", row => yS(row.recoveryIndex))
        .attr("r", 5)
        .style("fill", row => row.pointColor)
        .style("stroke", row => row.pointColor)
        .on("mouseenter", function (event, row) {
            d3.select(this).attr("r", 8);
            const bounds =
                chartWrap
                    .node()
                    .getBoundingClientRect();
            tooltip
                .html(`
                    <strong>${row.seriesName}</strong><br>
                    ${row.year}<br>
                    ${formatNumber(row[metric])}<br>
                    ${row.recoveryIndex.toFixed(1)}% of 2019
                `)
                .style("display", "block")
                .style(
                    "left",
                    `${event.clientX - bounds.left + 14}px`
                )
                .style(
                    "top",
                    `${event.clientY - bounds.top - 24}px`
                )
                .attr("aria-hidden", "false");
        })
        .on("mouseleave", function () {
            d3.select(this).attr("r", 5);
            tooltip
                .style("display", "none")
                .attr("aria-hidden", "true");
        });

    const latestCountryPoint = countrySeries[countrySeries.length - 1];
    const placeAnnotationBelow = latestCountryPoint.recoveryIndex >= 90;
    const annotationY = yS(latestCountryPoint.recoveryIndex) +(placeAnnotationBelow ? 28 : -14);
    plot
        .append("text")
        .attr("class", "recovery-annotation")
        .attr( "x",xS(latestCountryPoint.year) - 8)
        .attr("y", annotationY)
        .attr("text-anchor", "end")
        .text(
            `${selectedName}: ${latestCountryPoint.recoveryIndex.toFixed(1)}% of 2019`
        );
    const legend = plot
        .append("g")
        .attr( "transform", "translate(20,20)");
    legend
        .append("line")
        .attr("x1", 0)
        .attr("x2", 26)
        .attr("y1", 0)
        .attr("y2", 0)
        .attr("class", "world-recovery-line");
    legend
        .append("text")
        .attr("x", 34)
        .attr("y", 5)
        .attr("class", "annotation-detail")
        .text("World");
    legend
        .append("line")
        .attr("x1", 0)
        .attr("x2", 26)
        .attr("y1", 24)
        .attr("y2", 24)
        .attr("class", "country-recovery-line")
        .style("stroke-width", 4);
    legend
        .append("text")
        .attr("x", 34)
        .attr("y", 29)
        .attr("class", "annotation-detail")
        .text(selectedName);
}