import React from 'react';
import { motion } from 'motion/react';
import { INITIAL_TEAM } from '../data/initialData';

interface TeamSectionProps {
  embedded?: boolean;
}

export const TeamSection: React.FC<TeamSectionProps> = ({ embedded = false }) => {
  const content = (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        <div>
          <div className="text-xs uppercase tracking-widest text-red-600 font-mono font-semibold">
            Direcção &amp; Liderança
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-red-950 mt-1">
            Corpo Administrativo da G-EL Records
          </h2>
        </div>
        <p className="text-sm text-red-900/75 max-w-md">
          Equipa directiva responsável pela gestão estratégica, coordenação executiva, comunicação institucional e programação da agência.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {INITIAL_TEAM.map((member, index) => (
          <motion.div
            key={member.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{
              duration: 0.32,
              delay: index * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="group bg-white p-6 rounded-xl border border-red-200 flex flex-col justify-between hover:border-red-600 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
          >
            <div className="space-y-3">
              {member.photo ? (
                <div className="w-16 h-16 rounded-lg overflow-hidden border border-red-200 bg-red-50 shrink-0 shadow-xs">
                  <img
                    src={member.photo}
                    alt={`Fotografia de ${member.name}`}
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-lg bg-red-600 text-white font-bold font-mono text-sm flex items-center justify-center">
                  {member.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                </div>
              )}
              <div>
                <h3 className="font-bold text-red-950 text-base group-hover:text-red-700 transition-colors">
                  {member.name}
                </h3>
                <div className="text-xs text-red-600 font-semibold">{member.role}</div>
              </div>
              <p className="text-xs text-red-900/80 leading-relaxed">
                {member.bio}
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-red-100 flex items-center justify-between gap-2 text-[11px] text-red-800/80">
              <span className="font-medium text-red-950 truncate">{member.speciality}</span>
              <span className="font-mono text-red-600 font-semibold shrink-0">{member.experience}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  if (embedded) {
    return <div className="pt-8">{content}</div>;
  }

  return (
    <section className="py-14 sm:py-16 lg:py-20 bg-red-50 border-b border-red-200 text-red-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {content}
      </div>
    </section>
  );
};

