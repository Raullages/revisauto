import Image from "next/image";

export function MaintenanceBlueprint({ className }: { className?: string }) {
  return (
    <Image
      src="/images/pessoauto/manutencao.png"
      alt="Ilustração técnica de um pistão e uma chave de manutenção"
      width={1774}
      height={887}
      className={className}
    />
  );
}
