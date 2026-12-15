import { FooterClient } from "@/components/footer/footer-clinet";
import { getDivisions } from "@/lib/api/divisions";
import { getGeneralInfo } from "@/lib/api/general";

export async function FooterServer({
  recruitmentAvailable,
}: {
  recruitmentAvailable: boolean;
}) {
  const [generalInfo, divisions] = await Promise.all([
    getGeneralInfo(),
    getDivisions({ critical: false }),
  ]);

  return (
    <FooterClient
      generalInfo={generalInfo}
      divisionNames={divisions.map((division) => division.name)}
      recruitmentAvailable={recruitmentAvailable}
    />
  );
}
