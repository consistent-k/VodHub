import { CheckOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons';

import { useStyles } from './styles';

import { useThemeStore } from '@/store/useThemeStore';
import { themeList } from '@/themes';

export function ThemeSelector() {
    const { themeId, setThemeId } = useThemeStore();
    const { styles } = useStyles();
    return (
        <fieldset className={styles.options} aria-label="界面主题">
            {themeList.map((theme) => (
                <label key={theme.id} className={styles.option}>
                    <input type="radio" name="daoyingtv-theme" checked={theme.id === themeId} onChange={() => setThemeId(theme.id)} aria-label={theme.name} />
                    <span className={styles.body}>
                        <span
                            aria-hidden="true"
                            className={styles.sample}
                            style={{ background: theme.preview.background, color: theme.preview.primary, borderColor: theme.cssVariables['--color-border'] }}
                        >
                            <span style={{ background: theme.cssVariables['--color-bg-elevated'] }} />
                            <span style={{ background: theme.isDark ? undefined : theme.preview.accent }} />
                            <span style={{ background: theme.cssVariables['--color-bg-elevated'] }} />
                        </span>
                        <span className={styles.label}>
                            {theme.isDark ? <MoonOutlined /> : <SunOutlined />}
                            <strong>{theme.name}</strong>
                            {theme.id === themeId && <CheckOutlined className={styles.check} aria-hidden="true" />}
                        </span>
                        <small>{theme.description}</small>
                    </span>
                </label>
            ))}
        </fieldset>
    );
}
