import { useEffect, useRef, useState } from "react";
import { formatChartDate } from "../../../utils/dateFormatter";
import "./Chart.css";

const COMPACT_BAR_WIDTH_THRESHOLD = 105;
const NARROW_CHART_WIDTH = 320;

const Chart = ({ data = [] }) => {
    const contentRef = useRef(null);
    const [isCompact, setIsCompact] = useState(false);
    const [isNarrow, setIsNarrow] = useState(false);

    useEffect(() => {
        const el = contentRef.current;
        if (!el) return;

        const updateLayout = () => {
            const barCount = Math.max(data.length, 1);
            const widthPerBar = el.clientWidth / barCount;
            setIsCompact(widthPerBar < COMPACT_BAR_WIDTH_THRESHOLD);
            setIsNarrow(el.clientWidth <= NARROW_CHART_WIDTH);
        };

        updateLayout();

        const observer = new ResizeObserver(updateLayout);
        observer.observe(el);
        return () => observer.disconnect();
    }, [data.length]);

    // 1. Encontramos el valor máximo
    const maxValue = Math.max(...data.map(item => item.totalKgRescued), 0);

    // 2. Calculamos la escala dinámica
    const multiplier = maxValue > 0 ? Math.pow(10, Math.floor(Math.log10(maxValue))) : 1;

    const scale = maxValue > 0 ? Math.ceil(maxValue / multiplier) * multiplier : 1;

    // 3. Definimos la altura máxima del gráfico
    const MAX_HEIGHT = 150;

    // 4. Generamos las etiquetas del eje Y con paso entero (1, 10, 100, ...)
    const step = scale <= 10 ? 1 : Math.pow(10, Math.ceil(Math.log10(scale)) - 1);
    const labelCount = Math.round(scale / step) + 1;
    const axisLabels = Array.from({ length: labelCount }, (_, i) => scale - i * step);

    return (
        <div className="chart-container">

            {/* EJE VERTICAL */}
            <div className="chart-axis">

                {axisLabels.map((label, index) => (
                    <span key={index}>
                        {Number(label.toFixed(1))}
                    </span>
                ))}

            </div>

            {/* ÁREA DEL GRÁFICO */}
            <div className="chart-content" ref={contentRef}>

                {/* LÍNEAS HORIZONTALES */}
                <div className="chart-grid">
                    {axisLabels.map((label, index) => (
                        <div key={index} className="grid-line" />
                    ))}
                </div>{/*  */}

                {/* BARRAS */}
                <div className="chart-bars">

                    {data.map((item) => {
                        const height = (item.totalKgRescued / scale) * MAX_HEIGHT;
                        return (
                            <div className="bar-wrapper" key={item.date}>
                                <div
                                    className="bar"
                                    style={{ height: `${height}px` }}
                                >
                                    <span className="bar-value">
                                        {item.totalKgRescued}
                                    </span>
                                </div>
                                <span className={`bar-date ${isNarrow ? "bar-date--rotated" : ""}`}>
                                    {formatChartDate(item.date, isCompact)}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Chart;
