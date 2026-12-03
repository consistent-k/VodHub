import { Layout } from 'antd';
import { Outlet } from 'react-router';

import { useStyles } from './pageLayoutStyles';

const { Content } = Layout;

const PageLayout = () => {
    const { styles } = useStyles();
    return (
        <>
            <Content className={styles.content}>
                <div className={styles.main}>
                    <Outlet />
                </div>
            </Content>
        </>
    );
};

export default PageLayout;
