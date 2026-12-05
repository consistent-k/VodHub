import { useStyles } from './styles';

interface LoadingProps {
    placement?: 'page' | 'screen';
    description?: string;
    size?: 'small' | 'default' | 'large';
}

const Loading: React.FC<LoadingProps> = ({ placement, description = '加载中', size = 'default' }) => {
    const { styles, cx } = useStyles();

    const sizeClasses = {
        small: styles.sizeSmall,
        default: styles.sizeDefault,
        large: styles.sizeLarge
    };

    return (
        <div role="status" aria-label={description} className={cx(styles.container, placement === 'page' && styles.page, placement === 'screen' && styles.screen)}>
            <div className={styles.content}>
                <div className={cx(styles.spinner, sizeClasses[size])}>
                    <div className={styles.spinnerRing} />
                    <div className={styles.spinnerRing} />
                    <div className={styles.spinnerRing} />
                </div>
                {description && (
                    <div className={styles.loadingText}>
                        {description}
                        <span aria-hidden="true">…</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Loading;
