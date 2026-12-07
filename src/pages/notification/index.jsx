import PageBanner from '../../components/page-banner'
import personTwo from '../../assets/person 2.png'
import personThree from '../../assets/person 3.png'
import personFour from '../../assets/person 4.png'

const notifications = [
  {
    id: 1,
    avatar: personTwo,
    title: 'Dennis Nedry A bid of $100 has been placed.',
    time: 'Last Wednesday at 9:42 AM',
  },
  {
    id: 2,
    avatar: personThree,
    title: 'Your inspection form is verified',
    body:
      'Your inspection form has been approved. You now have access to Bidding Room 2 — inspection-required items.',
    time: 'Last Wednesday at 9:42 AM',
  },
  {
    id: 3,
    avatar: personFour,
    title: 'Dennis Nedry A bid of $100 has been placed.',
    body:
      'A seller has responded to your bid. Review the offer and accept or decline it before the auction closes.',
    time: 'Last Wednesday at 9:42 AM',
    actions: true,
  },
  {
    id: 4,
    icon: 'ri-flashlight-fill',
    title: 'New Account created',
    time: 'Last Wednesday at 9:42 AM',
  },
]

function Notification() {
  return (
    <>
      <PageBanner title="Notification" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl space-y-4">
          {notifications.map((item) => (
            <article key={item.id} className="rounded border border-gray-400 bg-white p-5">
              <div className="flex gap-3">
                {item.avatar ? (
                  <img
                    src={item.avatar}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-full border border-gray-200 object-cover"
                  />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-lg text-gray-500">
                    <i className={item.icon} aria-hidden="true" />
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-semibold text-gray-950">{item.title}</h2>

                  {item.body && (
                    <p className="mt-3 border-l-2 border-gray-300 pl-4 text-sm leading-6 text-gray-600">
                      {item.body}
                    </p>
                  )}

                  {item.actions && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        className="rounded bg-[#F7CF21] px-8 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        className="rounded bg-gray-950 px-8 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
                      >
                        Decline
                      </button>
                    </div>
                  )}

                  <p className="mt-3 text-xs text-gray-400">{item.time}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  )
}

export default Notification
