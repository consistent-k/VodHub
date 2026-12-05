import { CheckOutlined } from '@ant-design/icons';
import { Card, Flex, Typography } from 'antd';

import { useStyles } from './styles';

import { useThemeStore } from '@/store/useThemeStore';
import { themeList, ThemeId } from '@/themes';

const { Text } = Typography;

export function ThemeSelector() {
    const { themeId, setThemeId } = useThemeStore();
    const { styles, cx } = useStyles();

    return (
        <div className={styles.grid}>
            {themeList.map((theme) => {
                const isSelected = themeId === theme.id;

                return (
                    <Card
                        key={theme.id}
                        hoverable
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSelected}
                        aria-label={`使用${theme.name}主题`}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                setThemeId(theme.id as ThemeId);
                            }
                        }}
                        onClick={() => setThemeId(theme.id as ThemeId)}
                        className={cx(styles.card, isSelected && styles.cardSelected)}
                        style={{
                            maxWidth: '100%',
                            cursor: 'pointer',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                        styles={{
                            body: {
                                padding: 12
                            }
                        }}
                    >
                        {isSelected && (
                            <div className={styles.check}>
                                <CheckOutlined />
                            </div>
                        )}

                        <Flex vertical gap={12}>
                            <div
                                className={styles.preview}
                                style={{
                                    backgroundColor: theme.preview.background,
                                    borderRadius: 8,
                                    padding: 12,
                                    height: 64,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between'
                                }}
                            >
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <div
                                        style={{
                                            width: 40,
                                            height: 8,
                                            backgroundColor: theme.preview.primary,
                                            borderRadius: 4
                                        }}
                                    />
                                    <div
                                        style={{
                                            width: 24,
                                            height: 8,
                                            backgroundColor: theme.preview.accent,
                                            borderRadius: 4
                                        }}
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <div
                                        style={{
                                            flex: 1,
                                            height: 24,
                                            backgroundColor: theme.preview.accent,
                                            borderRadius: 4,
                                            opacity: 0.6
                                        }}
                                    />
                                    <div
                                        style={{
                                            flex: 1,
                                            height: 24,
                                            backgroundColor: theme.preview.accent,
                                            borderRadius: 4,
                                            opacity: 0.4
                                        }}
                                    />
                                </div>
                            </div>

                            <Flex vertical gap={4}>
                                <Text strong style={{ fontSize: 14 }}>
                                    {theme.name}
                                </Text>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                    {{ vercel: '简洁黑白', airbnb: '明亮活力', claude: '温暖柔和', dark: '夜间观影' }[theme.id]}
                                </Text>
                            </Flex>
                        </Flex>
                    </Card>
                );
            })}
        </div>
    );
}
