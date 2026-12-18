import repairImage from '../../assets/image 1.webp'
import refrigeratorRepairImage from '../../assets/image (2).webp'
import dryerRepairImage from '../../assets/image (5).webp'
import washerRepairImage from '../../assets/image (4).webp'
import CommonButton from '../button'
import RepairBookingForm from '../repair-booking-form'

const refrigeratorServices = [
  'Compressors and Condensers',
  'Electric components (Circuit boards)',
  'Thermostats',
  'Solenoids',
  'Ice Makers',
  'Fan/motors',
  'Water Lines',
  'Door Switches and Seals',
  'Lights',
]

const refrigeratorProblems = [
  'Making noise',
  'Not staying cold',
  'Refrigerator Freezes',
  'Freezer Ices Up',
  "Ice maker doesn't work properly",
]

const dryerServices = [
  'Thermostat',
  'Timer',
  'Belts',
  'Rollers',
  'Motor',
  'Drum',
  'Fuses',
]

const dryerProblems = [
  'Dryer makes strange noises or vibrates',
  'Dryer runs but never heats up',
  "Dryer doesn't run",
  "Dryer runs but doesn't get clothes dry",
  'Dryer runs but then shuts off quickly',
]

const washerServices = [
  'Motors',
  'Agitators',
  'Circuit Board (Electric components)',
  'Programmer',
  'Hoses and Control Valves',
  'Tubs',
  'Drain pump and hose',
]

const washerProblems = [
  "Washer won't turn",
  'Not draining properly',
  'Will not spin and/or agitate',
  'Leaking water',
  'Does not dispense detergent',
  'Washer is shaking and moving',
  'Washer is noisy',
  'Washer smells',
  'Soap residue remains on clothes',
]

function ApplianceDetails(props) {
  return (
    <div className="mt-12 grid w-full items-center gap-8 md:grid-cols-2 md:gap-12">
      <div
        className={`relative mx-auto aspect-[0.87] w-full max-w-sm overflow-hidden ${
          props.imageOnLeft ? 'md:order-1' : 'md:order-2'
        }`}
      >
        <img
          src={props.image}
          alt={props.imageAlt}
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
        />
      </div>

      <div className={props.imageOnLeft ? 'md:order-2' : 'md:order-1'}>
        <h2 className="mb-3 text-3xl font-bold leading-tight text-gray-950 sm:text-4xl">
          {props.title}
        </h2>

        <p className="mb-4 text-sm font-semibold leading-6 text-gray-900 sm:text-base">
          {props.description}
        </p>

        <ul className="mb-5 list-disc space-y-1 pl-5 text-sm leading-6 text-gray-700 sm:text-base">
          {props.services.map((service) => (
            <li key={service}>{service}</li>
          ))}
        </ul>

        <h3 className="mb-3 text-sm font-bold uppercase text-gray-900 sm:text-base">
          {props.problemsHeading}
        </h3>

        <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-gray-700 sm:text-base">
          {props.problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function ApplianceRepairSection() {
  return (
    <section className="bg-white px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-center text-3xl font-bold leading-tight text-gray-950 sm:text-4xl">
          Appliance Repair
        </h1>

        <div className="grid w-full items-center gap-3 md:grid-cols-2 md:gap-12">
          <div className="relative mx-auto aspect-[1.06] w-full max-w-sm overflow-hidden md:order-2">
            <img
              src={repairImage}
              alt="Technician repairing a refrigerator"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
            />
          </div>

          <div className="md:order-1">
            <h2 className="mb-4 text-2xl font-bold leading-tight text-gray-950 sm:text-3xl">
              All Desert Appliance
            </h2>

            <p className="text-sm leading-7 text-gray-700 sm:text-base">
              We offer a full range of expert appliance service and repairs for
              refrigerators, freezers, ice makers, dishwashers, stoves, washing
              machines (top or front loading), and gas or electric dryers. We
              service most major brands, including Samsung, LG, Maytag,
              Whirlpool, Kenmore, KitchenAid, GE, Frigidaire, and many more.
              All repairs come with a 90-day warranty on parts and labor and a
              1-year warranty on refrigerator compressors.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <CommonButton
                onClick={() => window.location.assign('tel:+923338185347')}
                className="inline-flex items-center gap-3 rounded bg-[#F7CF21] px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Call Us <i aria-hidden="true" className="ri-arrow-right-line"></i>
              </CommonButton>

              <CommonButton
                onClick={() =>
                  window.location.assign(
                    'mailto:kareemusmani80@gmail.com?subject=Appliance%20Repair%20Appointment',
                  )
                }
                className="inline-flex items-center gap-3 rounded bg-[#F7CF21] px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Book An Appointment <i aria-hidden="true" className="ri-arrow-right-line"></i>
              </CommonButton>
            </div>
          </div>
        </div>

        <RepairBookingForm />

        <ApplianceDetails
          title="Refrigerator/Freezer"
          description="Count on us for expert refrigerator/freezer repair services, including repair or replacement of:"
          services={refrigeratorServices}
          problems={refrigeratorProblems}
          problemsHeading="Common Refrigerator/Freezer Problems"
          image={refrigeratorRepairImage}
          imageAlt="Technician repairing an open refrigerator"
          imageOnLeft
        />

        <ApplianceDetails
          title="Washing Machines"
          description="Count on All Desert Appliance for expert washing machine repair services, including repair or replacement of:"
          services={washerServices}
          problems={washerProblems}
          problemsHeading="Common Washing Machine Problems"
          image={washerRepairImage}
          imageAlt="Technician repairing a washing machine"
        />

        <ApplianceDetails
          title="Dryers"
          description="All Desert Appliance is here for you with expert dryer repair services, including repair or replacement of:"
          services={dryerServices}
          problems={dryerProblems}
          problemsHeading="Common Dryer Problems"
          image={dryerRepairImage}
          imageAlt="Technician inspecting a dryer"
          imageOnLeft
        />

      </div>
    </section>
  )
}

export default ApplianceRepairSection
