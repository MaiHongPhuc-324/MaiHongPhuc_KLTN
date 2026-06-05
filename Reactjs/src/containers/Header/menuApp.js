export const adminMenu = [
    { // Quản lý người dùng & Bác sĩ
        name: 'menu.admin.manage-user',
        menus: [
            { name: 'menu.admin.crud', link: '/system/user-manage' },
            { name: 'menu.admin.crud-redux', link: '/system/user-redux' },
            { name: 'menu.admin.manage-doctor', link: '/system/manage-doctor' },
            // Chuyển quản lý lịch trình và bệnh nhân vào đây
            { name: 'menu.doctor.manage-schedule', link: '/system/manage-schedule' },
            { name: 'menu.doctor.manage-patient', link: '/system/manage-patient' },
            {
                name: 'menu.doctor.manage-history', link: '/system/patient-history'
            },
        ],
    },
    { // Quản lý phòng khám
        name: 'menu.admin.clinic',
        menus: [
            { name: 'menu.admin.manage-clinic', link: '/system/manage-clinic' },
        ]
    },
    { // Quản lý chuyên khoa
        name: 'menu.admin.specialty',
        menus: [
            { name: 'menu.admin.manage-specialty', link: '/system/manage-specialty' },
        ]
    },
    { // Quản lý cẩm nang
        name: 'menu.admin.handbook',
        menus: [
            { name: 'menu.admin.manage-handbook', link: '/system/manage-handbook' },
        ]
    },
];
export const doctorMenu = [{
    name: 'menu.doctor.manage-schedule',
    menus: [
        {
            name: 'menu.doctor.manage-patient', link: '/system/manage-patient'
        },
    ]
}];