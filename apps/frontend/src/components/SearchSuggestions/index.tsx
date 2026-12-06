import { SUCCESS_CODE } from '@daoyingtv/shared';
import { Button, Flex } from 'antd';
import { useEffect, useState } from 'react';

import { tmdbSearchApi } from '@/services';
import useAppConfigStore from '@/store/useAppConfigStore';
import useSearchHistoryStore from '@/store/useSearchHistoryStore';

interface SearchSuggestionsProps {
    query: string;
    suggestFromTmdb: boolean;
    onSelect: (query: string) => void;
}
export default function SearchSuggestions({ query, suggestFromTmdb, onSelect }: SearchSuggestionsProps) {
    const { queries, clear } = useSearchHistoryStore();
    const enabled = useAppConfigStore((state) => state.tmdb_enabled);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    useEffect(() => {
        setSuggestions([]);
        if (!enabled || !suggestFromTmdb || !query.trim()) return;
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const res = await tmdbSearchApi({ query: query.trim(), page: 1 }, { signal: controller.signal, timeout: 8000 });
                if (!controller.signal.aborted && res.code === SUCCESS_CODE && res.data) setSuggestions([...new Set(res.data.results.map((item) => item.title))].slice(0, 6));
            } catch {
                /* 联想失败时保留本地搜索历史 */
            }
        }, 300);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [enabled, query, suggestFromTmdb]);
    const local = queries.filter((item) => !query.trim() || item.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).slice(0, 6);
    const choices = [...new Set([...local, ...(suggestFromTmdb ? suggestions : [])])].slice(0, 8);
    if (!choices.length) return null;
    return (
        <Flex vertical gap={8} role="region" aria-label="搜索建议">
            <Flex align="center" gap={8}>
                <span>{query.trim() ? '搜索建议' : '最近搜索'}</span>
                {queries.length > 0 && (
                    <Button size="small" type="text" onClick={clear}>
                        清空搜索历史
                    </Button>
                )}
            </Flex>
            <Flex gap={8} wrap>
                {choices.map((item) => (
                    <Button key={item} onClick={() => onSelect(item)}>
                        {item}
                    </Button>
                ))}
            </Flex>
        </Flex>
    );
}
