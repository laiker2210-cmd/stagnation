import { useState } from 'react';
import { MONTHS_SHORT } from '@/data/constants';
import Modal from './Modal';
import styles from '@/styles/components/register.module.scss';

export default function RegisterModal({ isOpen, onClose, onOpenAgreement, onLogin, page = false }) {
    const [form, setForm] = useState({
        nick: '', email: '', pass: '', pass2: '',
        day: '', month: '', year: '', agree: false
    });

    if (!isOpen) return null;

    const handleChange = (field) => (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setForm({ ...form, [field]: value });
    };

    const handleSubmit = () => {
        const { nick, email, pass, pass2, agree } = form;
        if (!nick || !email || !pass || !pass2) return alert('Заполните все поля');
        if (pass !== pass2) return alert('Пароли не совпадают');
        if (!agree) return alert('Вы должны согласиться с соглашением');
        alert(`Регистрация прошла!\nНик: ${nick}`);
        onClose();
        onLogin?.(nick);
    };

    return (
        <Modal onClose={onClose} page={page} contentClassName={styles.content}>
            <h2 className={styles.title}>Регистрация нового игрока</h2>

            <input type="text" placeholder="Никнейм" value={form.nick} onChange={handleChange('nick')} className={styles.input} />
            <input type="email" placeholder="Email" value={form.email} onChange={handleChange('email')} className={styles.input} />
            <input type="password" placeholder="Пароль" value={form.pass} onChange={handleChange('pass')} className={styles.input} />
            <input type="password" placeholder="Повторите пароль" value={form.pass2} onChange={handleChange('pass2')} className={styles.input} />

            <div className={styles.birthRow}>
                <select value={form.day} onChange={handleChange('day')}>
                    <option value="">День</option>
                    {Array.from({ length: 31 }, (_, i) => (
                        <option key={i} value={i + 1}>{i + 1}</option>
                    ))}
                </select>
                <select value={form.month} onChange={handleChange('month')}>
                    <option value="">Месяц</option>
                    {MONTHS_SHORT.map((m, i) => (
                        <option key={i} value={i + 1}>{m}</option>
                    ))}
                </select>
                <select value={form.year} onChange={handleChange('year')}>
                    <option value="">Год</option>
                    {Array.from({ length: 61 }, (_, i) => {
                        const year = 1950 + i;
                        return <option key={year} value={year}>{year}</option>;
                    })}
                </select>
            </div>

            <label className={styles.agreeLabel}>
                <input type="checkbox" checked={form.agree} onChange={handleChange('agree')} />
                <span>
                    Я ознакомился и согласен с{' '}
                    <a href="#" onClick={(e) => { e.preventDefault(); onOpenAgreement(); }}>
                        пользовательским соглашением
                    </a>
                    .
                </span>
            </label>

            <button type="button" onClick={handleSubmit} className={styles.submitBtn}>
                Зарегистрироваться
            </button>
        </Modal>
    );
}