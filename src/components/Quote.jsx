import { useState, useEffect } from 'react';
import { quotes } from '@/data/quotes';
import styles from '@/styles/components/quote.module.scss';

export default function Quote() {
    const [index, setIndex] = useState(0);
    const [opacity, setOpacity] = useState(0);

    useEffect(() => {
        const show = setTimeout(() => setOpacity(1), 100);
        return () => clearTimeout(show);
    }, []);

    useEffect(() => {
        let fadeTimeout;
        const interval = setInterval(() => {
            setOpacity(0);
            fadeTimeout = setTimeout(() => {
                setIndex((prev) => (prev + 1) % quotes.length);
                setOpacity(1);
            }, 500);
        }, 12000);

        return () => {
            clearInterval(interval);
            clearTimeout(fadeTimeout);
        };
    }, []);

    return (
        <div className={styles.quote} style={{ opacity }}>
            {quotes[index]}
        </div>
    );
}