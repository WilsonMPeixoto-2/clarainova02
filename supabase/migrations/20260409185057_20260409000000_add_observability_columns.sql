-- BLOCO 6: Observabilidade custo x qualidade
-- Adiciona colunas explicitas para metricas de roteamento e qualidade

ALTER TABLE public.chat_metrics 
ADD COLUMN generation_provider TEXT,
ADD COLUMN quality_flag TEXT,
ADD COLUMN response_mode TEXT,
ADD COLUMN retrieval_mode TEXT;

COMMENT ON COLUMN public.chat_metrics.generation_provider IS 'free | paid | web_grounded | insufficient | legacy';
COMMENT ON COLUMN public.chat_metrics.quality_flag IS 'satisfatoria | degradada | insuficiente';

-- Indices para facilitar agregacao
CREATE INDEX chat_metrics_generation_provider_idx ON public.chat_metrics (generation_provider);
CREATE INDEX chat_metrics_quality_flag_idx ON public.chat_metrics (quality_flag);
CREATE INDEX chat_metrics_response_mode_idx ON public.chat_metrics (response_mode);
CREATE INDEX chat_metrics_retrieval_mode_idx ON public.chat_metrics (retrieval_mode);
