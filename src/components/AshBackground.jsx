import { useEffect, useRef } from 'react';
import { ASH_PARTICLE_COUNT } from '@/data/constants';
import styles from '@/styles/components/ash.module.scss';

export default function AshBackground() {
    const ashRef = useRef(null);

    useEffect(() => {
        const ash = ashRef.current;
        if (!ash || ash.childElementCount > 0) return;

        for (let i = 0; i < ASH_PARTICLE_COUNT; i++) {
            const p = document.createElement('div');
            p.className = styles.particle;
            const size = Math.random() * 7 + 3;
            p.style.setProperty('--size', `${size}px`);
            p.style.left = `${Math.random() * 100}vw`;
            p.style.animationDuration = `${Math.random() * 16 + 14}s`;
            p.style.animationDelay = `-${Math.random() * 28}s`;
            ash.appendChild(p);
        }
    }, []);

    return <div className={styles.ash} ref={ashRef}></div>;
}