import disclaimer from '@daoyingtv/shared/disclaimer.zh-CN.json';
import { Modal, Typography } from 'antd';
import { useState } from 'react';
import store from 'store2';

const { Paragraph } = Typography;

interface DisclaimerProps {
    open?: boolean;
    onClose?: () => void;
}

const Disclaimer = ({ open = false, onClose }: DisclaimerProps) => {
    const [needsConsent, setNeedsConsent] = useState(() => !store.get('daoyingtv-disclaimer-agree'));
    const close = () => {
        setNeedsConsent(false);
        onClose?.();
    };

    return (
        <Modal
            title={disclaimer.title}
            open={needsConsent || open}
            centered
            closable={!needsConsent}
            okText={needsConsent ? '同意并继续' : '我知道了'}
            cancelText={needsConsent ? '不同意' : '关闭'}
            mask
            onOk={() => {
                if (needsConsent) store.set('daoyingtv-disclaimer-agree', true);
                close();
            }}
            onCancel={() => {
                if (needsConsent) window.open('about:blank', '_self');
                else close();
            }}
        >
            {disclaimer.paragraphs.map((paragraph, index) => (
                <Paragraph key={paragraph}>
                    {index + 1}. {paragraph}
                </Paragraph>
            ))}
        </Modal>
    );
};

export default Disclaimer;
