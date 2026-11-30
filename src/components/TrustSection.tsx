import { ShieldCheck, FileText, BookmarkSimple } from '@phosphor-icons/react';
import { motion, type Variants } from 'motion/react';

export default function TrustSection() {
  const pillars = [
    {
      title: "Fundamentação Estrita",
      description: "Todas as respostas são ancoradas diretamente em decretos, portarias e manuais oficiais do SEI-Rio, com indicações de fontes para auditoria rápida.",
      icon: BookmarkSimple,
      badge: "Base Legal"
    },
    {
      title: "Segurança & Privacidade",
      description: "Ambiente digital seguro, operando sob conformidade estrita da LGPD para preservar o sigilo das rotinas e consultas operacionais.",
      icon: ShieldCheck,
      badge: "Privacidade"
    },
    {
      title: "Atualização de Corpus",
      description: "Atualizações constantes do acervo documental para refletir com exatidão as últimas atualizações administrativas governamentais.",
      icon: FileText,
      badge: "Curadoria"
    }
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.65,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  return (
    <section className="relative py-24 md:py-28 overflow-hidden" aria-labelledby="trust-section-title">
      <div className="container mx-auto px-6 max-w-[1280px]">
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--gold-1))] font-semibold mb-3">
            Pilares e Confiabilidade
          </p>
          <h2 id="trust-section-title" className="font-display text-4xl md:text-5xl tracking-tight leading-tight text-foreground">
            Apoio operacional com segurança e precisão jurídica
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed mt-4 max-w-xl mx-auto">
            A CLARA serve ao seu dia a dia operacional entregando respostas rápidas e auditáveis, sempre respeitando os parâmetros oficiais do SEI-Rio.
          </p>
        </div>

        <motion.div
          className="grid gap-6 md:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {pillars.map((p) => (
            <motion.div
              key={p.title}
              variants={itemVariants}
              className="group relative flex flex-col p-8 rounded-[1.6rem] border border-[hsl(var(--text-primary)/0.04)] bg-gradient-to-b from-[hsl(var(--bg-elev)/0.6)] to-[hsl(var(--bg-base)/0.4)] backdrop-blur-2xl hover:border-[hsl(var(--gold-1)/0.2)] transition-all duration-300 shadow-[0_20px_50px_hsl(var(--shadow)/0.3)]"
            >
              <div className="absolute top-6 right-6 px-3 py-1 rounded-full border border-[hsl(var(--text-primary)/0.04)] bg-[hsl(var(--bg-elev)/0.3)] text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                {p.badge}
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center border border-[hsl(var(--gold-1)/0.15)] bg-[hsl(var(--gold-1)/0.05)] text-[hsl(var(--gold-1))] group-hover:bg-[hsl(var(--gold-1)/0.15)] group-hover:scale-105 transition-all duration-300 mb-6">
                <p.icon size={22} weight="light" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-3">{p.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed flex-1">{p.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
